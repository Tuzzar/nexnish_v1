# NexNish

Agency platform for **NexNish**, the web studio founded by Ibrahim Kholilullah. One site that sells web services,
delivers digital products and offers free in-browser tools, with its own CMS and admin.

**Live:** https://nexnish.com

![NexNish homepage](docs/screenshot.jpg)

## What it does

- **Services and pricing.** Service pages, pricing, portfolio and client reviews.
- **Digital products.** Templates, e-books, AI prompts and scripts with instant download.
- **13 free tools that run in the browser.** Background remover, image compressor and converter, photo enhancer,
  passport photo maker, PDF editor and PDF tools, invoice generator, QR generator, signature pad, colour palette,
  slug generator and word counter. Files never leave the visitor's device.
- **Content platform.** Blog with RSS, dynamic Open Graph images and an auto-generated sitemap.
- **Admin dashboard.** Role-based admin with a collection-based CMS, blog editor, contact inbox, review moderation,
  newsletter subscribers and site settings.
- **Bilingual.** English and Bangla.

## Tech stack

| Layer | Tools |
| --- | --- |
| Framework | TanStack Start (React 19, SSR, server functions), TanStack Router and Query, TypeScript |
| UI | Tailwind CSS, Radix UI, Lenis, cmdk |
| Back end | Supabase: PostgreSQL, Auth, Row-Level Security, role-based access (`user_roles`) |
| Browser processing | @imgly/background-removal, browser-image-compression, pdf-lib, pdf.js, JSZip, qrcode |
| Deploy | Cloudflare Workers (edge SSR), automatic deploys from GitHub |

## Project structure

```
src/
  routes/                 file-based routes: pages, tools, blog, products, services
  routes/_authenticated/  admin and customer dashboard (protected)
  routes/api/             server endpoints (Open Graph images)
  components/  lib/       UI components and shared logic
supabase/migrations/      database schema and security policies
```

## Run locally

```bash
npm install
npm run dev
```

Add a `.env` file with your own Supabase project (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`).

---

© NexNish. The code is shared to show my work. Please don't reuse the brand, design or content.
