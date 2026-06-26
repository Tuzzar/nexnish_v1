// Server-only courier provider integrations.
// Each provider reads its own env vars and returns a normalized ProviderResult.
// Missing keys → status "unconfigured" (no throw), so other providers still run.

import type { CourierName, ProviderResult } from "./types";

const TIMEOUT_MS = 8000;

async function withTimeout<T>(p: Promise<T>, ms = TIMEOUT_MS): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await p;
  } finally {
    clearTimeout(t);
  }
}

function unconfigured(name: CourierName, msg = "API key not configured"): ProviderResult {
  return { name, status: "unconfigured", total: 0, success: 0, cancelled: 0, message: msg };
}

function errored(name: CourierName, msg: string): ProviderResult {
  return { name, status: "error", total: 0, success: 0, cancelled: 0, message: msg };
}

function ok(
  name: CourierName,
  total: number,
  success: number,
  cancelled: number,
): ProviderResult {
  return { name, status: "ok", total, success, cancelled };
}

// ---------- Pathao (OAuth password grant, token cached) ----------
let pathaoToken: { token: string; exp: number } | null = null;

function getPathaoBase() {
  const env = (process.env.PATHAO_ENV || "production").trim().toLowerCase();
  return env === "sandbox" || env === "test" || env === "development"
    ? "https://courier-api-sandbox.pathao.com"
    : "https://api-hermes.pathao.com";
}

function getPathaoFallbackBase(primary: string) {
  return primary.includes("sandbox")
    ? "https://api-hermes.pathao.com"
    : "https://courier-api-sandbox.pathao.com";
}

async function requestPathaoToken(base: string, credentials: {
  id: string;
  secret: string;
  username: string;
  password: string;
}) {
  const res = await fetch(`${base}/aladdin/api/v1/issue-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: credentials.id,
      client_secret: credentials.secret,
      username: credentials.username,
      password: credentials.password,
      grant_type: "password",
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    return {
      ok: false as const,
      error: `Pathao ${base.includes("sandbox") ? "sandbox" : "production"} auth ${res.status}: ${body.slice(0, 180)}`,
    };
  }

  const data = (await res.json()) as { access_token: string; expires_in: number };
  return { ok: true as const, data };
}

async function pathaoAccessToken(): Promise<string | null> {
  const id = process.env.PATHAO_CLIENT_ID?.trim();
  const secret = process.env.PATHAO_CLIENT_SECRET?.trim();
  const username = process.env.PATHAO_USERNAME?.trim();
  const password = process.env.PATHAO_PASSWORD?.trim();
  if (!id || !secret || !username || !password) return null;

  const now = Date.now();
  if (pathaoToken && pathaoToken.exp - 60_000 > now) return pathaoToken.token;

  const credentials = { id, secret, username, password };
  const primaryBase = getPathaoBase();
  const primary = await requestPathaoToken(primaryBase, credentials);
  const tokenResponse = primary.ok
    ? primary
    : await requestPathaoToken(getPathaoFallbackBase(primaryBase), credentials);

  if (!tokenResponse.ok) {
    throw new Error(
      `${primary.error} | ${tokenResponse.error}. Pathao API username/password/client info match korche na. Secure form diye credentials abar update korte hobe.`,
    );
  }

  const data = tokenResponse.data;
  pathaoToken = { token: data.access_token, exp: now + data.expires_in * 1000 };
  return pathaoToken.token;
}

async function checkPathao(phone: string): Promise<ProviderResult> {
  try {
    const token = await pathaoAccessToken();
    if (!token) return unconfigured("Pathao");
    const base = getPathaoBase();
    const res = await withTimeout(
      fetch(`${base}/aladdin/api/v1/user/info?phone=${phone}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );
    if (!res.ok) return errored("Pathao", `HTTP ${res.status}`);
    const j = (await res.json()) as {
      data?: { customer?: { total_delivery?: number; successful_delivery?: number } };
    };
    const total = j.data?.customer?.total_delivery ?? 0;
    const success = j.data?.customer?.successful_delivery ?? 0;
    return ok("Pathao", total, success, Math.max(0, total - success));
  } catch (e) {
    return errored("Pathao", (e as Error).message);
  }
}

// ---------- Steadfast ----------
async function checkSteadfast(phone: string): Promise<ProviderResult> {
  const apiKey = process.env.STEADFAST_API_KEY;
  const secret = process.env.STEADFAST_SECRET_KEY;
  if (!apiKey || !secret) return unconfigured("Steadfast");
  try {
    const res = await withTimeout(
      fetch(`https://portal.packzy.com/api/v1/fraud_check/${phone}`, {
        headers: { "Api-Key": apiKey, "Secret-Key": secret, "Content-Type": "application/json" },
      }),
    );
    if (!res.ok) return errored("Steadfast", `HTTP ${res.status}`);
    const j = (await res.json()) as {
      total_parcels?: number;
      successful_parcels?: number;
      cancelled_parcels?: number;
    };
    const total = j.total_parcels ?? 0;
    const success = j.successful_parcels ?? 0;
    const cancelled = j.cancelled_parcels ?? Math.max(0, total - success);
    return ok("Steadfast", total, success, cancelled);
  } catch (e) {
    return errored("Steadfast", (e as Error).message);
  }
}

// ---------- RedX ----------
async function checkRedx(phone: string): Promise<ProviderResult> {
  const token = process.env.REDX_API_TOKEN;
  if (!token) return unconfigured("RedX");
  try {
    const res = await withTimeout(
      fetch(`https://openapi.redx.com.bd/v1.0.0-beta/fraud-check?phone=${phone}`, {
        headers: { "API-ACCESS-TOKEN": `Bearer ${token}` },
      }),
    );
    if (!res.ok) return errored("RedX", `HTTP ${res.status}`);
    const j = (await res.json()) as {
      data?: { total?: number; delivered?: number; cancelled?: number };
    };
    const total = j.data?.total ?? 0;
    const success = j.data?.delivered ?? 0;
    const cancelled = j.data?.cancelled ?? Math.max(0, total - success);
    return ok("RedX", total, success, cancelled);
  } catch (e) {
    return errored("RedX", (e as Error).message);
  }
}

// ---------- Paperfly ----------
async function checkPaperfly(phone: string): Promise<ProviderResult> {
  const apiKey = process.env.PAPERFLY_API_KEY;
  const secret = process.env.PAPERFLY_SECRET_KEY;
  if (!apiKey || !secret) return unconfigured("Paperfly");
  try {
    const res = await withTimeout(
      fetch("https://api.paperfly.com.bd/v1/fraud_check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "x-secret-key": secret,
        },
        body: JSON.stringify({ phone }),
      }),
    );
    if (!res.ok) return errored("Paperfly", `HTTP ${res.status}`);
    const j = (await res.json()) as {
      total?: number;
      success?: number;
      cancelled?: number;
    };
    const total = j.total ?? 0;
    const success = j.success ?? 0;
    return ok("Paperfly", total, success, j.cancelled ?? Math.max(0, total - success));
  } catch (e) {
    return errored("Paperfly", (e as Error).message);
  }
}

// ---------- Sundarban ----------
async function checkSundarban(phone: string): Promise<ProviderResult> {
  const token = process.env.SUNDARBAN_API_TOKEN;
  if (!token) return unconfigured("Sundarban");
  try {
    const res = await withTimeout(
      fetch(`https://sundarbancourierltd.com/api/v1/fraud-check?phone=${phone}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    );
    if (!res.ok) return errored("Sundarban", `HTTP ${res.status}`);
    const j = (await res.json()) as {
      total?: number;
      success?: number;
      cancelled?: number;
    };
    const total = j.total ?? 0;
    const success = j.success ?? 0;
    return ok("Sundarban", total, success, j.cancelled ?? Math.max(0, total - success));
  } catch (e) {
    return errored("Sundarban", (e as Error).message);
  }
}

// ---------- eCourier ----------
async function checkECourier(phone: string): Promise<ProviderResult> {
  const userId = process.env.ECOURIER_USER_ID;
  const apiKey = process.env.ECOURIER_API_KEY;
  const apiSecret = process.env.ECOURIER_API_SECRET;
  if (!userId || !apiKey || !apiSecret) return unconfigured("eCourier");
  try {
    const res = await withTimeout(
      fetch("https://backoffice.ecourier.com.bd/api/fraud-check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "USER-ID": userId,
          "API-KEY": apiKey,
          "API-SECRET": apiSecret,
        },
        body: JSON.stringify({ phone }),
      }),
    );
    if (!res.ok) return errored("eCourier", `HTTP ${res.status}`);
    const j = (await res.json()) as {
      total?: number;
      delivered?: number;
      cancelled?: number;
    };
    const total = j.total ?? 0;
    const success = j.delivered ?? 0;
    return ok("eCourier", total, success, j.cancelled ?? Math.max(0, total - success));
  } catch (e) {
    return errored("eCourier", (e as Error).message);
  }
}

export async function runAllProviders(phone: string): Promise<ProviderResult[]> {
  const results = await Promise.allSettled([
    checkPathao(phone),
    checkSteadfast(phone),
    checkRedx(phone),
    checkPaperfly(phone),
    checkSundarban(phone),
    checkECourier(phone),
  ]);
  const names: CourierName[] = [
    "Pathao",
    "Steadfast",
    "RedX",
    "Paperfly",
    "Sundarban",
    "eCourier",
  ];
  return results.map((r, i) =>
    r.status === "fulfilled" ? r.value : errored(names[i], "Unhandled error"),
  );
}
