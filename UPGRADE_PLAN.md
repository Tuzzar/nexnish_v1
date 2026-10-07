# NexNish Upgrade Plan

Status: ⬜ todo · 🟨 in progress · ✅ done

---

## Phase 1 — Trust & Accuracy Fixes ✅
ভুল/ভুয়া তথ্য সরানো — সবচেয়ে জরুরি।

- ✅ About, Hero, Portfolio-এর fake stats → আসল/data-driven সংখ্যা (`TOOLS.length` ইত্যাদি)
- ✅ Footer "10 tools / 99.98% uptime" → dynamic tool count
- ✅ Homepage fake testimonials সরানো — শুধু আসল (Supabase) review দেখাবে, না থাকলে empty state
- ✅ BentoGrid overclaim ("Zero drop-off guaranteed", "99/100", "280+ cities") সংশোধন
- ✅ FAQ "3x faster" দাবি নরম করা
- ✅ Services "Money-back guarantee" → "Fixed-scope quotes" (Phase 2-এ refund policy হলে ফেরানো যাবে)
- ✅ Contact info এক জায়গায়: `src/lib/site.ts` (WhatsApp, phone, email, socials)
- ✅ Domain এক করা — সব জায়গায় `SITE_URL` (`src/lib/seo/jsonld.ts`)
- ✅ Footer social links: খালি হলে লুকানো (`SOCIAL_LINKS`-এ link বসালেই দেখাবে)
- ✅ Contact page Phone icon ঠিক
- ✅ Portfolio `liveUrl: "#"` সরানো
- ✅ Tool page-এর "Ad slot" placeholder সরানো

**Pending (আপনার কাছ থেকে):** social links

---

## Phase 2 — Legal & Trust Pages ✅
- ✅ Privacy Policy (`/privacy`)
- ✅ Terms of Service (`/terms`)
- ✅ Refund Policy (`/refund-policy`) — FAQ/Pricing-এর 50/50 payment ও refund নিয়মের সাথে মিলিয়ে
- ✅ Shared `LegalPage` component (TOC + contact box)
- ✅ Footer-এ legal links, sitemap-এ যোগ
- ✅ Services perk → "Pay only for delivered work"

**Review দরকার:** policy-র শর্তগুলো (7 দিনের product refund window, 7–10 দিনে refund) আপনার business-এর সাথে মেলে কিনা

---

## Phase 3 — Products & Services Detail Pages (~3–4 days)
এখন সব "Get it →" শুধু Contact-এ যায়।

- ⬜ `/products/$slug` — preview images, what's included, file format, FAQ, related products
- ⬜ Buy flow: bKash/Nagad manual order form বা WhatsApp order (pre-filled) — পরে payment gateway
- ⬜ `/services/$slug` — scope, deliverables, process, timeline, pricing tiers, related case study, FAQ
- ⬜ Service features generic থেকে specific করা
- ⬜ Pricing ↔ Services ↔ Estimator-এর দাম consistent করা
- ⬜ Product/Service schema (JSON-LD) detail page-এ

**আপনার কাছ থেকে লাগবে:** কোন products আসলে বিক্রির জন্য রেডি, payment পদ্ধতি

---

## Phase 4 — Portfolio & About (Proof) (~2 days)
- ⬜ Portfolio: আসল project screenshot, client link, অথবা "Concept project" লেবেল
- ⬜ About: founder/team পরিচিতি, ছবি, গল্প, timeline
- ⬜ Case study ↔ Service cross-link

**আপনার কাছ থেকে লাগবে:** আসল project list, screenshot, team info

---

## Phase 5 — Tools Upgrade + Tool SEO (~4–5 days)
- ⬜ ToolShell-এ SEO content block: How to use, Features, FAQ (+ FAQ schema), related tools, canonical
- ⬜ QR Generator: color, logo, size, error-correction, SVG/PNG export, WiFi/vCard/WhatsApp type
- ⬜ Color Palette: lock colors, harmony modes, contrast (WCAG) check, export CSS/Tailwind/JSON
- ⬜ Word Counter: keyword density, Bangla support, reading/speaking time, char limits (Twitter/meta)
- ⬜ Slug Generator: bulk mode, separator option, stop-word removal, transliteration
- ⬜ Tools index: category filter, search

---

## Phase 6 — Blog Strategy Cleanup (~2–3 days)
- ⬜ Duplicate posts merge (12 ways ↔ 15 ways, image compress EN ↔ BN → hreflang pair)
- ⬜ Beginner "অনলাইনে আয়" posts: রাখা/সরানো সিদ্ধান্ত — বা আলাদা "Learn" section
- ⬜ Category list ঠিক করা (Freelancing, Tools filter-এ যোগ)
- ⬜ Publish date ঠিক করা
- ⬜ Unused hardcoded `BLOG_POSTS` (`src/lib/blog.ts`) cleanup
- ⬜ নতুন agency-focused content plan (case study, technical guide, tool tutorial)

**আপনার কাছ থেকে লাগবে:** কোন posts রাখবেন / সরাবেন সিদ্ধান্ত

---

## Phase 7 — UX & Performance (~2 days)
- ⬜ Splash screen: শুধু প্রথম visit-এ / খুব ছোট করা
- ⬜ Homepage ১০ section → ৬–৭ (Estimator/Comparison/Workflow overlap কমানো)
- ⬜ Mobile layout pass, Lighthouse audit ও fix
- ⬜ 404 / empty states polish

---

## Phase 8 — Technical SEO Final Pass (~1 day)
- ⬜ সব page-এ canonical + og:url consistent
- ⬜ Sitemap-এ সব নতুন page (products, services, legal)
- ⬜ Schema validation (Organization, Product, Service, FAQ, Breadcrumb)
- ⬜ Meta title/description সব page-এ review
