## F4 — Review Submission Flow

Goal: let real visitors submit reviews of NexNish, moderate them from admin, and show approved reviews on the homepage Testimonials section (and a dedicated `/reviews` page).

### User flow

```text
Visitor → /reviews → "Write a review" form → submit
        → status: pending  (public cannot see)
Admin  → /admin/reviews → approve / reject / delete
        → status: approved → appears on Home + /reviews
```

### Database (single migration)

Table `public.reviews`:
- `name` (text, 2–80)
- `role` (text, optional, ≤120) — e.g. "Founder, Studio X"
- `email` (text, optional, ≤200) — never shown publicly, only for admin follow-up
- `rating` (int, 1–5)
- `quote` (text, 20–600)
- `status` (enum: `pending` | `approved` | `rejected`, default `pending`)
- `featured` (bool, default false) — pin to homepage
- `user_id` (uuid, nullable) — set automatically when logged in
- `created_at`, `updated_at` (+ trigger)

RLS + grants:
- `anon` + `authenticated` → INSERT only, with length/rating checks + honeypot server-side length limits.
- `anon` + `authenticated` → SELECT where `status = 'approved'` (safe columns only, exposed via a view `reviews_public` that hides `email`).
- Admins (via `has_role`) → full SELECT/UPDATE/DELETE on the base table.
- Base table SELECT policy denies non-admin direct reads so `email` never leaks.

### Backend server functions (`src/lib/reviews.functions.ts`)

- `submitReview` — public, Zod-validated, honeypot field, rate-limited by simple `created_at` window check per email/IP-less (best-effort). Inserts with `status='pending'`, attaches `user_id` if session present.
- `listApprovedReviews` — public, reads from `reviews_public` view.
- `listAllReviews` — admin only (verifies `has_role`), returns everything for moderation.
- `moderateReview` — admin only, sets `status` and/or `featured`.
- `deleteReview` — admin only.

### Frontend

1. **`/reviews` route (public)**
   - Hero + grid of approved reviews (featured first).
   - "Write a review" button opens an inline form: name, role (optional), email (optional), rating (1–5 stars), quote, honeypot. Success toast: "Thanks! Your review is pending approval."
   - SEO head + JSON-LD `AggregateRating` / `Review` schema based on approved data.

2. **Home `Testimonials` component**
   - Replace hardcoded array with `useSuspenseQuery` on `listApprovedReviews` (featured, limit 3).
   - If DB has fewer than 3 approved, fall back to the current hardcoded set so the section never looks empty.
   - Add a small "Share your experience →" link to `/reviews`.

3. **Admin — `/admin/reviews` route (`_authenticated`)**
   - Table: name, rating, quote preview, status badge, submitted date.
   - Actions per row: Approve, Reject, Feature toggle, Delete.
   - Filter tabs: Pending (default) / Approved / Rejected / All.
   - Link added to admin sidebar (from `/admin/blog`).

### Sitemap & navigation

- Add `/reviews` to `sitemap.xml` and Footer "Company" section.
- Optional: link in Header under About? (skip to avoid nav bloat).

### Security notes

- All lengths validated with Zod both client and server side.
- `email` column blocked from public reads via view + restrictive base-table SELECT policy.
- Honeypot hidden field rejects bot submissions server-side.
- Admin actions gated by `has_role(auth.uid(), 'admin')` inside server fns (not client checks).

### Out of scope (can add later)

- Photo/avatar upload
- Email notification to admin on new submission (needs email domain setup — deferred earlier)
- Reply/thread on reviews
