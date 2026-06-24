# NexNish — Build Plan

NexNish ekta multi-purpose platform: **Digital Products + Services + Free Tools + Blog + Portfolio**, with multiple income streams (service selling, digital products, affiliate, ads, sponsored, premium tools, lead-gen).

Ekbare sob banale messy hobe ar quality kombe. Tai ami **phase-wise** build korbo — proti phase shesh hole tumi review korba, tarpor next phase.

---

## Tech Stack (confirmed)

- **Frontend:** React 19 + TanStack Start + Vite + TypeScript (already setup)
- **Styling:** Tailwind v4 + shadcn/ui (already setup)
- **Backend / DB / Auth / Storage:** Lovable Cloud (Supabase under the hood)
- **Blog/CMS:** Supabase tables (custom lightweight CMS, admin panel)
- **Hosting:** Lovable (later VPS + Cloudflare CDN jodi chao)

---

## Design Direction (proposal)

- **Style:** Modern, premium, slightly dark — Apple/Linear/Vercel vibe, NOT generic purple-gradient AI look
- **Theme:** Dark-first with light mode toggle
- **Typography:** Bold display font for headings (e.g. Space Grotesk / Sora), clean sans for body (Inter)
- **Brand color:** Suggestion — electric blue/cyan accent (#00D4FF) on near-black bg. Final palette tumi confirm korba.
- **Layout:** Spacious, grid-based, micro-animations, gradient mesh in hero

---

## Site Map (final)

```
/                          Home (hero + featured products/services/tools/blog/testimonials)
/products                  All digital products (filter by category)
/products/$slug            Single product (buy/download)
/services                  All services
/services/$slug            Single service (with order/contact CTA)
/tools                     All free tools (grid)
/tools/age-calculator
/tools/emi-calculator
/tools/password-generator
/tools/image-compressor
/tools/qr-generator
/tools/unit-converter
/blog                      Blog index (filter by category)
/blog/$slug                Single post
/resources                 Guides / checklists / templates / case studies
/portfolio                 Completed projects + case studies
/portfolio/$slug           Single project
/contact                   Form + WhatsApp + socials
/about
/auth                      Login / signup
/dashboard                 User: downloads, orders
/admin                     Admin: manage products, services, blog, orders, tools
```

---

## Build Phases

### Phase 1 — Foundation & Design System  *(start here)*
- Brand setup (logo placeholder, colors, fonts, design tokens in `src/styles.css`)
- Global layout: header (nav + mega-menu), footer, mobile menu, theme toggle
- Home page with all sections as **static/mock data first** (hero, featured products, services, tools, blog, testimonials, CTA)
- About + Contact (form UI only) + 404
- SEO meta per route

**Deliverable:** Beautiful working marketing site, no backend yet.

---

### Phase 2 — Free Tools (high-traffic, ad-friendly)
- `/tools` index page
- 6 fully-working client-side tools: Age Calc, EMI Calc, Password Generator, Image Compressor, QR Generator, Unit Converter
- Each tool: own route, own SEO, share button, related tools
- AdSense-ready slot components (empty placeholders)

**Why early:** Tools = traffic = ad revenue + SEO authority. Pure frontend, no backend needed.

---

### Phase 3 — Enable Lovable Cloud + Auth
- Enable Cloud
- Auth: email/password + Google
- User dashboard shell (`/dashboard`)
- Admin role via `user_roles` table + `has_role()` function
- Admin shell (`/admin`) — role-gated

---

### Phase 4 — Blog (CMS)
- Tables: `blog_posts`, `blog_categories`, `blog_tags`
- Admin: create/edit/delete posts (Markdown or rich text), upload cover image
- Public: `/blog` index with category filter, `/blog/$slug` with reading time, share, related posts
- SEO: per-post meta + og:image + JSON-LD Article schema

---

### Phase 5 — Digital Products + Storefront
- Tables: `products`, `product_categories`, `orders`, `downloads`
- Admin: CRUD products (file upload to Cloud storage, price, category, cover)
- Public: `/products` grid + filters, `/products/$slug` detail
- Checkout (Phase 5a: free downloads + lead capture; Phase 5b: Stripe integration when you're ready)
- User dashboard: "My Downloads"

---

### Phase 6 — Services + Lead Gen
- Tables: `services`, `service_inquiries`
- Public service pages with packages/pricing tiers
- Inquiry form → saves to DB + emails you (via server function + Resend)
- WhatsApp deep-link button

---

### Phase 7 — Portfolio + Resources + Testimonials
- Tables: `portfolio_projects`, `testimonials`, `resources`
- Admin CRUD for each
- Public pages

---

### Phase 8 — Monetization polish
- AdSense integration (real slots)
- Affiliate link manager (admin can add affiliate products with tracking)
- Sponsored post badge support in blog
- Newsletter signup (lead-gen)
- Analytics dashboard for admin (views, orders, top tools, top posts)

---

### Phase 9 — Premium tools + Subscription *(future)*
- Gate certain tools behind login + plan
- Subscription via Stripe

---

## Questions before I start Phase 1

1. **Brand color** — electric blue/cyan (#00D4FF) accent on dark, OR onno kichu preferred (purple, green, orange, red)?
2. **Language** — UI English-only, Bangla-only, or both (toggle)?
3. **Logo** — ami text-based logo banai ekhon, naki tumi pore upload korba?
4. **Phase 1 scope OK?** Naki kono section add/remove korte chao?

Tumi 1–4 answer dile ami **Phase 1 implement** kora shuru kore dibo. Each phase shesh hole preview dekhe approve korba, tarpor next phase.
