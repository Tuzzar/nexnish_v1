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

## Phase 6 — Blog Strategy Cleanup 🟨 (code ✅, content সিদ্ধান্ত বাকি)
- ✅ Category filter শুধু যেগুলোতে post আছে (Freelancing, Tools সহ) — `src/lib/blog.ts`
- ✅ ভাষা filter (English / বাংলা) + বাংলা badge, `lang` attribute, Article schema `inLanguage`
- ✅ Featured post grid-এ আর দুইবার দেখায় না
- ✅ Read time format এক রকম ("12 min read"), admin-এ "Auto" read time বাটন
- ✅ Admin category list-এ Freelancing/Tools যোগ (আগে edit করলে ভুল দেখাত)
- ✅ Bug fix: search (Ctrl+K)-এ আগে ভুয়া/নেই এমন blog post দেখাত — এখন আসল post, সরাসরি post-এ যায়
- ✅ Bug fix: blog heading ID hydration mismatch (TOC link ভুল হতে পারত)
- ✅ প্রতিটা post-এর শেষে প্রাসঙ্গিক CTA (tool / product / service) — internal linking
- ✅ EN ↔ BN একই বিষয়ের post-এ "বাংলায় পড়ুন / Read in English" link
- ✅ Unused hardcoded `BLOG_POSTS` সরানো
- ⬜ (Admin থেকে, আপনার সিদ্ধান্ত) ১০টার মধ্যে ১০টাই "featured" — ১–২টা রাখা
- ⬜ (Admin থেকে) Category ঠিক করা: freelancing/income post-গুলো → Freelancing
- ⬜ (সিদ্ধান্ত) Beginner "অনলাইনে আয়" post রাখা হবে কিনা — আমার পরামর্শ: রাখুন (traffic আনে)
- ⬜ নতুন content plan: case study, technical guide, tool tutorial

**Note:** Publish date সব একই দিনে (Jul 10) — এটা আসল তারিখ, তাই বদলানো হয়নি।

---

## Phase 7 — UX & Performance ✅
- ✅ Splash screen সরানো — প্রতিটা নতুন session-এ পুরো page ঢেকে রাখত (LCP 7.9s-এর প্রধান কারণ)
- ✅ Hero heading-এর opacity-0 fade animation সরানো (LCP element সাথে সাথে দেখায়)
- ✅ Homepage ১০ → ৮ section: BentoGrid ও AgencyComparison ("95–100 PageSpeed Guaranteed" দাবি) সরানো
- ✅ নতুন "Recent Work" section — আসল ৩টা project
- ✅ Testimonials section শুধু আসল review থাকলেই দেখায়
- ✅ Mobile (375px) সব page-এ horizontal overflow চেক — tool page-এর overflow ঠিক
- ✅ Accessibility: hidden mobile menu/CTA-তে `inert`, contrast, footer heading order, scroll button label
- ✅ Logo-তে width/height (layout shift কমায়)
- ⬜ (পরে) Google Fonts self-host / preload (render-blocking)

Lighthouse (live, deploy-এর আগে, mobile): Performance 59 · Accessibility 91 · Best Practices 100 · SEO 100

---

## Phase 8 — Technical SEO Final Pass ✅
- ✅ ৬২টা page crawl করে audit (title, description, canonical, og:url, og:image, H1, schema)
- ✅ সব indexable page-এ একটাই canonical + og:url (nexnish.com), og:image
- ✅ মূল page-এর title keyword-সহ (Home, About, Services, Pricing, Portfolio, Blog, Contact)
- ✅ Detail page-এর meta description ৭০–১৬০ অক্ষরে (`src/lib/seo/meta.ts`)
- ✅ Blog post: page-এ একটাই H1 (content-এর heading এক ধাপ নিচে), লম্বা title-এ brand বাদ, description trim
- ✅ Homepage-এ Organization/WebSite schema দুইবার ছিল — একবার; Organization-এ founder, contact, Dhaka address
- ✅ `/reviews`-এ canonical যোগ; `/admin` noindex নিশ্চিত
- ⬜ (Admin থেকে) ৮টা blog post-এর title ৬০ অক্ষরের বেশি — ছোট করলে Google-এ পুরো দেখাবে
- ⬜ (Deploy-এর পরে) Google Search Console-এ sitemap submit + Rich Results Test
