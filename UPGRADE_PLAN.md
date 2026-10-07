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

## Phase 3 — Products & Services Detail Pages ✅
- ✅ `/products/$slug` — overview, what's included, formats, ideal for, order steps, related products
- ✅ Order flow: WhatsApp / email pre-filled order (bKash, Nagad, Rocket, bank, PayPal, Wise)
- ✅ `/services/$slug` — overview, deliverables, ideal for, process, related case studies, FAQ, quote CTA
- ✅ Product & Service JSON-LD (+ FAQ schema), sitemap-এ সব detail page
- ✅ List cards + homepage cards → detail page link
- ✅ Prices aligned: Landing ৳18,500 · Web Dev ৳38,000 · E-commerce ৳58,000 (Estimator-এর সাথে মিলিয়ে)
- ✅ Bug fix: `/portfolio/$slug` case study page আগে list page দেখাত — ঠিক করা হয়েছে
- ⬜ (পরে) Online payment gateway (bKash/SSLCommerz) + auto download

**Review দরকার:** প্রতিটা product-এর "What's included" ও "Formats" আসল ফাইলের সাথে মেলে কিনা

---

## Phase 4 — Portfolio & About (Proof) ✅
- ✅ বানানো ৮টা project সরিয়ে ibrahimkholilullah.com-এর ৭টা আসল project (live link + আসল screenshot)
- ✅ ৪টা পূর্ণ case study (Nuqtah Naturals, Nuqtah Institute, Byat Al-Qalam, Osman Al Ahnaf)
- ✅ Fake testimonial ও metric (+42% ইত্যাদি) সরানো
- ✅ About: founder section (Ibrahim Kholilullah), recent work, আসল stats
- ✅ Service page → related আসল project
- ⬜ (পরে) Ibn Mobarak, WithU BD, NexNish-এর case study লেখা
- ⬜ (পরে) Founder-এর ছবি, client testimonial (অনুমতি নিয়ে)

---

## Phase 5 — Tools Upgrade + Tool SEO ✅
- ✅ সব ১৩টা tool page-এ How to use, Features, FAQ, related tools (`ToolGuide` + `src/lib/tool-content.ts`)
- ✅ সব tool page-এ canonical, OG image, breadcrumb, WebApplication + FAQ schema (`src/routes/tools.tsx`)
- ✅ QR Generator: Link/Text/Wi-Fi/WhatsApp/Email/Phone, color, size, margin, error correction, PNG + SVG
- ✅ Color Palette: harmony modes, lock, Space shortcut, WCAG contrast, CSS/Tailwind/JSON export
- ✅ Word Counter: reading + speaking time, unique words, keyword density, platform limits, Bangla sentence (।)
- ✅ Slug Generator: bulk mode, separator, stop words, max length, Bangla → English transliteration
- ✅ Tools index meta description ঠিক (নেই এমন "password generator" সরানো)
- ⬜ (পরে) Tools index: category filter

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
