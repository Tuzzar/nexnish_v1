import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { FraudCheckResult, ProviderResult, CourierName } from "./types";

const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^(\+?88)?01[3-9]\d{8}$/, "Invalid BD phone number"),
});

const COURIERS: CourierName[] = [
  "Pathao",
  "Steadfast",
  "RedX",
  "Paperfly",
  "Sundarban",
  "eCourier",
];

function demoResults(phone: string): ProviderResult[] {
  let seed = 0;
  for (let i = 0; i < phone.length; i++) seed = (seed * 31 + phone.charCodeAt(i)) >>> 0;
  return COURIERS.map((name, i) => {
    const r = (seed * (i + 7)) >>> 0;
    const total = r % 20;
    const success = total === 0 ? 0 : Math.max(0, total - ((r >> 3) % (total + 1)));
    return {
      name,
      status: "ok" as const,
      total,
      success,
      cancelled: total - success,
      message: "demo",
    };
  });
}

export const checkCourierFraud = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => phoneSchema.parse(data))
  .handler(async ({ data }): Promise<FraudCheckResult> => {
    const clean = data.phone.replace(/^\+?88/, "");

    const { runAllProviders } = await import("./providers.server");
    let couriers = await runAllProviders(clean);

    const anyConfigured = couriers.some((c) => c.status !== "unconfigured");
    let mode: "live" | "demo" = "live";

    if (!anyConfigured) {
      couriers = demoResults(clean);
      mode = "demo";
    }

    const total = couriers.reduce((a, c) => a + c.total, 0);
    const success = couriers.reduce((a, c) => a + c.success, 0);
    const cancelled = couriers.reduce((a, c) => a + c.cancelled, 0);
    const rate = total === 0 ? 0 : Math.round((success / total) * 100);

    return { phone: clean, couriers, total, success, cancelled, rate, mode };
  });
