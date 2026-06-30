# NexNish — Polish & Performance Plan

Goal: make the site *feel* premium (motion, identity, page transitions) and *be* faster (LCP, bundle, images). Shipped in 4 small phases so each one is independently visible.

---

## Phase 1 — Iconic Branded Loader

A loader users will actually wait to watch.

- **Splash loader** (first visit only): full-screen, dark gradient bg, the NexNish "N" mark drawing itself via SVG `stroke-dasharray` animation, orange glow pulse behind it, "BUILD · SELL · GROW" letters fading in one by one. Auto-dismiss when fonts + hero image ready, max 1.2s ceiling.
- **Route loader** (between pages): slim 2px sunset-gradient progress bar pinned to top of viewport (NProgress-style, but custom & token-driven). Driven by TanStack Router's `isLoading` / pending state — no extra deps.
- **Inline loaders**: replace generic spinners in tools (bg-remover, courier-check, etc.) with a small spinning "N" mark variant for brand consistency.

Files: `src/components/brand/SplashLoader.tsx`, `src/components/layout/RouteProgress.tsx`, `src/components/brand/Spinner.tsx`. Wired in `__root.tsx`.

---

## Phase 2 — Page Transitions & Micro-Animations

- **Page transitions**: wrap `<Outlet />` in `__root.tsx` with a Motion `AnimatePresence` keyed by `location.pathname`. Fade + 8px upward slide, 250ms, easing `[0.22, 1, 0.36, 1]`. Respects `prefers-reduced-motion`.
- **Scroll-reveal**: section-level fade-up on enter using `IntersectionObserver` (one tiny custom hook `useReveal`). Apply to Hero sub-elements, tool cards, product cards, testimonials, blog cards. Staggered children (60ms gap).
- **Hover polish**:
  - Tool/product/service cards: lift + sunset border-glow on hover, image zoom 1.03.
  - Buttons: subtle gradient sweep on primary CTAs.
  - Header links: animated underline (already partly there — extend to mobile drawer).
- **Hero**: animated gradient orb behind headline (slow rotate + scale breathing), typed/word-shuffle effect on the rotating tagline word.
- **Number counters**: portfolio/testimonials stats count up on scroll.

Dep: install `motion` (lightweight, modern Framer Motion successor). ~20KB gz.

---

## Phase 3 — Performance

Concrete, measurable wins:

1. **Image pipeline**
   - All `/src/assets/*.png|jpg` → WebP/AVIF via `vite-imagetools` (build-time, zero runtime cost).
   - Add `width`/`height` attrs on every `<img>` to kill CLS.
   - `loading="lazy"` + `decoding="async"` on everything below the fold; `fetchpriority="high"` + preload on the hero/LCP image.
2. **Route-level code splitting**
   - Tools are already file-routed (auto-split). Lazy-load heavy tool deps (`@imgly/background-removal`, `qrcode`, image compressor lib) inside the tool component, not at module top — keeps home bundle small.
3. **Font loading**
   - Add `font-display: swap` + preconnect to font CDN in `__root.tsx`.
   - Subset to Latin + Bengali only.
4. **Prefetching**
   - Router `defaultPreload: "intent"` (likely already on) — verify and set `defaultPreloadDelay: 50`.
5. **Header/Footer**
   - Memoize nav arrays; avoid recreating Logo `src` on every render (cache by theme).
6. **Drop unused shadcn components** from final bundle — tree-shake check.
7. **Cache headers** for `/assets/*` (Cloudflare auto-handles, but verify long-cache on `_assets/`).

Target: Lighthouse Performance 95+, LCP < 1.5s on 4G.

---

## Phase 4 — Quality-of-Life

- **Scroll-to-top** floating button (appears after 400px scroll, fades in).
- **404 page**: animated lost-in-space NexNish "N" with playful copy + back/home buttons.
- **Toast polish**: success toasts get a tiny confetti puff for tool completions (bg-remove done, image converted, etc.).
- **Theme toggle**: animate icon swap (sun ↔ moon rotate-flip).
- **Skeleton states** for blog/products lists instead of empty flashes.

---

## Suggested rollout

```text
Day 1  → Phase 1 (loader + route progress)        [highest visual ROI]
Day 1  → Phase 2 page transitions + scroll-reveal [biggest "feel" jump]
Day 2  → Phase 3 perf (images + lazy tool deps)
Day 2  → Phase 4 polish (scroll-top, toggle anim, 404)
```

## Tech notes

- Add: `motion` (animations), `vite-imagetools` (image transform). No backend changes.
- Respect `prefers-reduced-motion` everywhere — disable transforms, keep opacity only.
- All colors stay on existing sunset tokens — no new design tokens needed.
- Mobile: every animation tested at 360px; loaders sized down; scroll-reveal threshold 0.1.

---

**Konta theke shuru korbo?**
- (A) Pura plan — Phase 1 → 4 ek e shuru kori
- (B) Shudhu Phase 1 (loader + route progress) — quickest "wow"
- (C) Shudhu Phase 2 (page transitions + animations)
- (D) Shudhu Phase 3 (performance focus)
