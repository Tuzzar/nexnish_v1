# Courier Fraud Check — Real API Integration Plan

Goal: Demo mode replace kore real merchant API diye BD courier fraud check. Tomar own API keys Lovable Cloud secrets e thakbe, server function diye CORS-bypass + key hide.

## Architecture

```text
Browser (tools/courier-check)
   │  phone number
   ▼
createServerFn  checkCourierFraud({ phone })
   │  Promise.allSettled — parallel calls
   ├─► Pathao API     (Bearer token, auto-refresh)
   ├─► Steadfast API  (Api-Key + Secret-Key headers)
   ├─► RedX API       (API-ACCESS-TOKEN header)
   ├─► Paperfly API   (api_key + secret_key)
   ├─► Sundarban API  (token)
   └─► eCourier API   (USER-ID + API-KEY + API-SECRET)
   │
   ▼
Normalize → { courier, total, success, cancelled, successRate, riskLevel }
   ▼
UI: per-courier card + aggregate risk badge
```

## Phases

### Phase 1 — Foundation (this turn)
1. Enable Lovable Cloud (server functions + secret storage).
2. File structure:
   - `src/lib/courier/types.ts` — shared `CourierResult`, `CourierStats` types.
   - `src/lib/courier/providers/{pathao,steadfast,redx}.server.ts` — provider fetchers.
   - `src/lib/courier/check.functions.ts` — `checkCourierFraud` server fn, parallel fan-out.
3. Wire `tools.courier-check.tsx` to call server fn via `useServerFn` + TanStack Query. Keep demo fallback when provider returns `unconfigured`.
4. Risk rules (per courier): successRate ≥ 80% = low, 50–80% = medium, < 50% = high. Aggregate = worst of configured providers.
5. Graceful degradation: missing key → card shows "Not configured" badge, doesn't break others. API error → "Unavailable" badge with retry.

### Phase 2 — Add Top 3 keys
Add these secrets when you have them:
- `PATHAO_CLIENT_ID`, `PATHAO_CLIENT_SECRET`, `PATHAO_USERNAME`, `PATHAO_PASSWORD` (OAuth password grant; cache access_token in-memory by expiry)
- `STEADFAST_API_KEY`, `STEADFAST_SECRET_KEY`
- `REDX_API_TOKEN`

### Phase 3 — Remaining 3 couriers
- `PAPERFLY_API_KEY`, `PAPERFLY_SECRET_KEY`
- `SUNDARBAN_API_TOKEN`
- `ECOURIER_USER_ID`, `ECOURIER_API_KEY`, `ECOURIER_API_SECRET`

### Phase 4 — Polish
- Server-side in-memory cache (5 min TTL per phone) to cut cost on repeat checks.
- Basic rate limit: max 10 checks/min per IP (cookie-based counter).
- Log only phone hash + outcome (never raw keys).

## Technical notes

- Each provider file exports `async function check(phone): Promise<ProviderResult>` and reads its own `process.env.*` inside the function (Worker runtime injects env per request).
- `checkCourierFraud` uses `Promise.allSettled` so one slow/broken provider doesn't block others. Per-provider timeout: 8s via `AbortController`.
- Pathao token refresh: module-level `let cached: { token, expiresAt }`; refresh when `expiresAt - now < 60s`.
- All providers normalized to `{ total_parcel, success_parcel, cancelled_parcel }` shape before scoring.
- No PII logged. Phone validation: BD format `^(\+?88)?01[3-9]\d{8}$` before any provider call.

## What I'll build now (this turn)
1. Enable Cloud.
2. Create types + Pathao/Steadfast/RedX provider scaffolds (returning `unconfigured` until keys added).
3. Create `checkCourierFraud` server fn.
4. Refactor `tools.courier-check.tsx` to call real fn; demo mode toggle stays as fallback.

After this is live, give me the API keys (top 3 first) and I'll wire them via `add_secret` — instant activation, no code change needed.
