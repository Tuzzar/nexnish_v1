# NexNish CMS Plan — সবকিছু Admin থেকে Edit

লক্ষ্য: সাইটের সব content (products, services, portfolio, pricing, FAQ, page texts, contact info…) admin panel থেকে add / edit / delete / reorder করা যাবে — code না ছুঁয়ে।

Status: ⬜ todo · 🟨 in progress · ✅ done

## Safety rules (সব phase-এ)
- Database-এ content না থাকলে বা টেবিল না থাকলে সাইট **আগের built-in content** দেখাবে — কখনো ভাঙবে না।
- Admin-এ "Import current content" বাটন — বর্তমান সাইটের content একবারে database-এ কপি করে, তারপর edit।
- শুধু `admin` role লিখতে পারে (database RLS দিয়ে আটকানো); সবাই শুধু published content পড়তে পারে।
- প্রতিটা phase শেষে: typecheck + lint + build + browser test → তারপর push।

## Architecture
- একটা generic টেবিল `cms_entries (collection, slug, data jsonb, sort_order, published)` — নতুন content type যোগ করতে নতুন SQL লাগবে না।
- `site_settings`-ও একই টেবিলে (`collection = 'settings'`)।
- ছবি: Supabase Storage bucket `media` (public read, admin upload)।
- Root loader সব published content একবারে আনে → `useCms()` দিয়ে যেকোনো component পায়।
- Admin-এ schema-driven generic editor: প্রতিটা collection-এর field list (text, textarea, markdown, number, toggle, select, list, image, icon) থেকে form তৈরি।

## Phase 1 — Foundation ✅
- SQL migration: `cms_entries`, `media` bucket + policies, contact/newsletter admin read access
- CMS data layer (server fn + fallback + `useCms`)
- Generic admin editor (list, add, edit, delete, publish toggle, reorder, import defaults)
- Image upload (media)
- Site settings: contact info, WhatsApp, social links
- Inbox: contact form messages + newsletter subscribers

## Phase 2 — Products & Services ✅
- Products: title, price, old price, category, badge, cover image, overview, includes, formats, ideal for
- Services: title, price, duration, category, icon, features, deliverables, FAQ, related projects
- সব public page (list, detail, home, search) CMS থেকে

## Phase 3 — Portfolio, Pricing, FAQ ✅
- Portfolio projects + case study + screenshot upload
- Pricing tiers, add-ons, pricing FAQ
- FAQ page + Homepage FAQ

## Phase 4 — Page texts ⬜
- Homepage hero (EN/BN), About page, CTA texts
- Project estimator options & prices
- Legal pages (Privacy, Terms, Refund) — markdown

## Phase 5 — Tools & final QA ⬜
- Tools: title, description, show/hide
- Sitemap ও SEO CMS থেকে
- পুরো সাইট regression test, mobile test

## আপনার একবারের কাজ
Phase 1-এর SQL (`supabase/migrations/…_cms.sql`) Supabase SQL Editor-এ একবার চালাতে হবে। না চালালেও সাইট আগের মতো চলবে, শুধু admin থেকে save হবে না।
