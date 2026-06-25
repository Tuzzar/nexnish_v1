# Courier Fraud Check Tool — Plan

Bangladesh e jei type tool tumi chao (jemon BDCourier / CourierCheck), seta basically ekta phone number nibe ar Pathao, Steadfast, RedX, Paperfly, Sundarban, eCourier ityadi courier theke oi number er **total parcel, successful, cancelled, success rate** dekhabe. Eta diye fraud/risky customer judge kora jay.

## Important — Data kothay theke asbe?

Eta **third-party API** charey kaj korbe na. Courier company gula direct public API dey na — tai sobai **BDCourier / CourierCheck / Courier Analytics** type aggregator API use kore. Sob gula **paid API** (monthly subscription / per-check credit).

Tomar 3 ta option:

**Option A — BDCourier API (recommended)**
- https://bdcourier.com — most popular, sob major courier cover kore
- Tumi tader ekta paid account nibe, API key pabe
- Amra Lovable Cloud secret hisebe `BDCOURIER_API_KEY` store korbo
- Server function theke call hobe (key browser e expose hobe na)

**Option B — Demo / Mock mode**
- Akhon API na niye fake/random data diye UI banai
- Real launch er age tumi API key dile switch kore dibo
- Visitor ke "Demo data" banner dekhabo

**Option C — Multiple API support**
- BDCourier + Courier Analytics + BDCourierCheck — jeta key debe seita use hobe
- Future-proof but ektu beshi kaj

## Tool er Flow

```text
[ Phone input: 01XXXXXXXXX ]  →  [ Check Now ]
        ↓
   Server function (key hidden)
        ↓
┌─────────────────────────────────────────┐
│  Summary card                           │
│  Total: 42 | Success: 35 | Cancel: 7    │
│  Success rate: 83%   Risk: LOW 🟢       │
├─────────────────────────────────────────┤
│  Per-courier breakdown                  │
│  Pathao    | 12 total | 11 ok | 92%    │
│  Steadfast | 18 total | 14 ok | 78%    │
│  RedX      |  8 total |  7 ok | 87%    │
│  Paperfly  |  4 total |  3 ok | 75%    │
└─────────────────────────────────────────┘
```

## Risk Logic (frontend)
- success rate ≥ 80% → **LOW** (green)
- 50–79% → **MEDIUM** (yellow)
- < 50% → **HIGH** (red)
- 0 parcel → **UNKNOWN** (gray)

## Files

```text
src/routes/tools.courier-check.tsx     # main page (phone form + result)
src/components/courier/CourierResult.tsx
src/components/courier/RiskBadge.tsx
src/lib/courier-check.functions.ts     # createServerFn → BDCourier API
src/lib/tools.ts                       # add new tool entry (icon: ShieldCheck)
```

## Tech details
- TanStack `createServerFn` (POST) — phone validate (Zod, 11 digit, `01` prefix)
- `process.env.BDCOURIER_API_KEY` server-side e read
- Rate limit / abuse er jonno akhon kichu na, future e add kora jabe
- Bangla + English UI text i18n e add hobe
- Mobile-first responsive card layout, sunset theme

## Question
Tumi kon option choose korba?
1. **Option A** — BDCourier paid API (real data, tomar API key lagbe)
2. **Option B** — Demo mode akhon, later API connect (recommended for now)
3. **Option C** — Multi-provider support

Janao, oi onujayi build shuru kori.
