
# NexNish Blog — SEO + Earning Roadmap

## 1. Research summary (Semrush data)

Boro income-generating tech/online-income blog gula ki pattern follow kore:

| Site | Winning pattern | Traffic driver |
|---|---|---|
| **backlinko.com** | Tool/comparison pages (`ahrefs vs semrush`, `ahrefs alternatives`), ultimate guides (`on-page seo`, `google ranking factors`) | Deep pillar content + free tools |
| **nichepursuits.com** | "Is X legit?" review posts (booking.com, stockx, g2a, seatgeek…) — top 15 pages = mostly legit-check reviews | Long-tail commercial intent + affiliate links |
| **smartpassiveincome.com** | Evergreen "how-to earn" tutorials, income reports, tool reviews | Email list + affiliate + course upsell |

**Common formula:**
1. Long-tail commercial keywords ("best X for Y", "X vs Y", "is X legit", "how to X in 2026")
2. 2000+ word ultimate guides with TOC, images, schema
3. Affiliate/display ads monetization (AdSense/Ezoic + Amazon/SaaS affiliates)
4. Strong internal linking + topic clusters
5. Email newsletter to compound traffic

**Amader site er current state:**
- Blog e maat 8 ta demo post, real search traffic nai (Semrush: "no data")
- Ekta o Bangla post nai — Bangla+English site holeo blog English only
- No categories/tags routes (SEO er jonno big miss)
- No related posts, TOC, reading progress, author bio
- No affiliate/monetization infrastructure
- Head meta OK, but content thin

**Kon keyword target korbo (starter):**
- Bangla long-tail — kom competition, amader biggest edge: `"অনলাইনে আয়"`, `"ফ্রিল্যান্সিং শুরু"`, `"ChatGPT দিয়ে income"`
- English long-tail: `"how to make money online for beginners"` (6.6k/mo, KD~60), `"which ai tool is best for marketing"` (CPC $10.32!), `"[tool] vs [tool]"` comparisons
- "Is X legit" style Bangla reviews (Daraz seller, Pathao courier, bKash cashback etc.)

---

## 2. Plan — 4 phases

### Phase 1 — Blog infrastructure upgrade (foundation)

Blog reader experience + SEO signals jate income korar moto site hoi.

- **Category & tag routes**: `/blog/category/$slug` and `/blog/tag/$tag` — Google er kache topical authority signal
- **Reading experience**:
  - Table of Contents (auto-generated from H2/H3)
  - Reading progress bar (top)
  - "X min read" already ase, add "Last updated" date
  - Author bio card at bottom (photo, name, social)
  - Related posts (same category, 3 cards)
  - Prev/Next post navigation
- **Social & sharing**:
  - Share buttons (WhatsApp, Facebook, X, LinkedIn, Copy link)
  - Sticky "share" rail on desktop
- **SEO enhancements**:
  - FAQPage JSON-LD (per post, from a `faqs` field)
  - Article schema er sathe `wordCount`, `keywords`, `image` add
  - Breadcrumb visible in UI (not just schema)
  - Auto-generate meta description from excerpt if empty
  - Image alt text enforcement in admin
- **Analytics**: Google Search Console + a simple view counter (already tracked?)

### Phase 2 — Content system upgrade (admin/CMS)

Ekhon `admin.blog.tsx` ase — tar sathe income-friendly features:

- **Rich content fields**: `faqs[]`, `key_takeaways[]`, `updated_at`, `focus_keyword`, `meta_description`, `tags[]`
- **Language field** (`bn` / `en`) — Bangla o English post support with `hreflang`
- **Cover image upload** (Supabase storage) — currently gradient placeholder only, real cover image = better OG/CTR
- **Draft/preview** flow
- **Author profiles table** — multiple authors, dedicated `/blog/author/$slug` pages (more indexable pages)
- **Content templates** (Listicle / How-to / Review / Comparison / News) — pre-filled structure

### Phase 3 — Content strategy (SEO-first calendar)

**Target: 30 quality posts in 90 days**, mixing Bangla + English.

**Bangla cluster** (low competition, biggest ROI for BD audience):
1. "২০২৬ সালে অনলাইনে আয়ের ১৫টি প্রমাণিত উপায়"
2. "ChatGPT দিয়ে টাকা আয়: বিগিনার গাইড"
3. "ফ্রিল্যান্সিং শুরু করবেন কিভাবে — A to Z"
4. "bKash vs Nagad vs Rocket: কোনটা ব্যবসার জন্য ভালো"
5. "Daraz এ product sell করে আয়" (review + how-to)
6. "Pathao Courier vs Steadfast vs RedX: কোনটা best" (amader courier tool er sathe link!)
7. "Canva দিয়ে income" / "Blogging শুরু" / "YouTube channel থেকে income"

**English cluster** (global affiliate potential):
1. "Best AI tools for marketing in 2026" (CPC $10+)
2. "ChatGPT vs Claude vs Gemini — honest comparison"
3. "How to compress images without losing quality" (link to amader tool!)
4. "Best free image converter tools" (tool comparison)
5. "How to make money online for beginners in 2026"
6. "Is [X] legit" style reviews — Fiverr, Upwork, PeoplePerHour ityadi
7. Tool-linked tutorials: "How to remove image background free" → CTA to `/tools/bg-remover`

**Content SOP per post:**
- 1500–2500 words
- Focus keyword in title, H1, first 100 words, URL, meta desc
- 3–5 H2 sections with H3 subsections
- 1 hero image + 3–5 in-content images (WebP, alt text)
- Internal links to 3–5 other blog posts + relevant tool/service page
- External links to 2–3 authority sources
- FAQ section (5 Qs) → FAQPage schema
- Clear CTA at end (newsletter / service / tool)

### Phase 4 — Monetization

- **Amader own tools ke funnel banano**: blog post → tool page → contact/service CTA (already have 8 tools, use them)
- **Affiliate links**: 
  - Bangladesh: Daraz, Pathao, hosting (Namecheap/Hostinger BD)
  - Global: SaaS affiliates (ConvertKit, Notion, Canva Pro, Jasper, hosting)
  - Amazon Associates
- **Display ads** (after ~10k/mo pageviews):
  - Start: Google AdSense
  - Scale: Ezoic / Mediavine / Raptive (higher RPM)
  - Ad slot components: in-content, sidebar, sticky bottom (already have MobileStickyCTA pattern)
- **Email capture**: newsletter form already ase — lead magnet ("Free Bangla Freelancing Checklist PDF") diye conversion barano
- **Sponsored post** slot in admin — "sponsored" badge auto add
- **Digital products**: eBook, notion template, course — sell from `/products`
- **Sitewide "as seen on"** — social proof for higher trust = higher affiliate CTR

---

## 3. Technical implementation order

Ami eta ei order e implement korbo (each = separate small ship, apnar approval nia):

1. **Reading experience upgrade** — TOC, reading progress, related posts, share buttons, author bio, prev/next
2. **Category + tag routes** — indexable topic hubs
3. **Enhanced schema + head** — FAQPage, expanded Article, breadcrumb UI, hreflang for bn/en
4. **Admin CMS upgrade** — FAQ field, tags, focus keyword, meta desc, cover image upload, language field, `updated_at`
5. **Author profile system** — table + `/blog/author/$slug` route
6. **Ad slot + affiliate link component** — reusable, disclosure banner
7. **Newsletter lead magnet** — PDF gated download
8. **Sponsored post support**
9. **Content pack** — I can draft 5 starter posts (mixed Bangla/English) so blog stops looking empty

---

## 4. What I need from you

Before I start building:

1. **Target audience priority**: Bangladesh (Bangla-heavy) / Global (English-heavy) / **Both 50-50**?
2. **Monetization priority**: Ads first, or affiliate first, or own services/tools funnel first?
3. **Content**: apni nije likhben, na ki ami AI diye draft banabo apnar approval er jonne?
4. **Kon phase theke suru** — phase 1 (infrastructure) theke suru korte chai, tar por baki gula sequentially?

Confirm korle ami **Phase 1 (Reading experience upgrade)** diye kaj shuru korbo.
