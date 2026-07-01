export type PortfolioCategory = "Web App" | "E-commerce" | "Landing Page" | "WordPress" | "Branding";

export interface CaseStudy {
  overview: string;
  challenge: string;
  approach: string[];
  results: { label: string; value: string }[];
  stack: string[];
  timeline: string;
  role: string;
  testimonial?: { quote: string; author: string; role: string };
  gallery?: { title: string; note: string }[];
}

export interface PortfolioItem {
  slug: string;
  title: string;
  client: string;
  category: PortfolioCategory;
  description: string;
  tags: string[];
  year: number;
  liveUrl?: string;
  gradient: string;
  metric?: { label: string; value: string };
  caseStudy?: CaseStudy;
}

export const PORTFOLIO_CATEGORIES: { key: PortfolioCategory | "All"; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Web App", label: "Web Apps" },
  { key: "E-commerce", label: "E-commerce" },
  { key: "Landing Page", label: "Landing Pages" },
  { key: "WordPress", label: "WordPress" },
  { key: "Branding", label: "Branding" },
];

export const PORTFOLIO: PortfolioItem[] = [
  {
    slug: "shopnest-ecommerce",
    title: "ShopNest — Modern E-commerce",
    client: "ShopNest BD",
    category: "E-commerce",
    description: "A blazing-fast multi-vendor storefront with bKash & Stripe checkout, custom dashboard and inventory sync.",
    tags: ["Next.js", "Supabase", "Stripe", "bKash"],
    year: 2025,
    liveUrl: "#",
    gradient: "from-orange-500/30 via-rose-500/20 to-amber-500/30",
    metric: { label: "Conversion lift", value: "+42%" },
    caseStudy: {
      overview:
        "ShopNest wanted to move from a slow off-the-shelf platform to a bespoke storefront that could handle multi-vendor listings, local payments, and daily flash sales without breaking.",
      challenge:
        "The legacy stack scored 38 on mobile PageSpeed, had a 6.2s LCP, and lost roughly 30% of checkouts on flaky bKash callbacks. Inventory across three warehouses drifted daily.",
      approach: [
        "Rebuilt the storefront on Next.js with edge-cached PDPs and image CDN presets tuned for BD mobile networks.",
        "Designed a unified checkout that handles Stripe, bKash, and Nagad with retry-safe webhooks and idempotent order writes.",
        "Shipped a vendor dashboard with role-based access, realtime inventory, and CSV/API sync to their warehouse system.",
        "Instrumented conversion funnel analytics so the ops team can spot drop-offs the same day.",
      ],
      results: [
        { label: "Conversion lift", value: "+42%" },
        { label: "Mobile LCP", value: "1.4s" },
        { label: "Checkout success", value: "98.6%" },
        { label: "Vendors onboarded", value: "120+" },
      ],
      stack: ["Next.js", "Supabase", "Stripe", "bKash", "Cloudflare", "Tailwind"],
      timeline: "10 weeks",
      role: "Design, frontend, backend, payments integration",
      testimonial: {
        quote:
          "The new store paid for itself in the first month. Checkout finally just works, even on 3G.",
        author: "Arif Hossain",
        role: "Founder, ShopNest BD",
      },
      gallery: [
        { title: "Storefront", note: "Edge-cached product pages with instant search." },
        { title: "Checkout", note: "One-page flow with local + card payments." },
        { title: "Vendor console", note: "Realtime orders, inventory, payouts." },
      ],
    },
  },
  {
    slug: "fintrack-dashboard",
    title: "FinTrack — Finance Dashboard",
    client: "FinTrack",
    category: "Web App",
    description: "Realtime analytics dashboard with charts, role-based access and AI-assisted insights.",
    tags: ["React", "TypeScript", "Recharts", "Supabase"],
    year: 2025,
    liveUrl: "#",
    gradient: "from-amber-500/30 via-orange-500/20 to-red-500/30",
    metric: { label: "Daily active users", value: "12k+" },
    caseStudy: {
      overview:
        "FinTrack needed a single dashboard where finance teams could watch cashflow, forecasts, and anomalies without exporting to spreadsheets.",
      challenge:
        "Data lived in five sources — Xero, Stripe, banks, payroll and a legacy MySQL — and refreshed on inconsistent schedules. Non-technical users needed a friendly UI.",
      approach: [
        "Modelled a unified finance schema in Postgres with typed views per report.",
        "Built a plug-in ETL layer that normalises source data and streams updates via websockets.",
        "Designed a component system for charts, KPI tiles, and filters that stays fast at 12k DAU.",
        "Layered AI-assisted insights that summarise anomalies in plain English.",
      ],
      results: [
        { label: "Daily active users", value: "12k+" },
        { label: "Time-to-insight", value: "-70%" },
        { label: "Data freshness", value: "< 60s" },
      ],
      stack: ["React", "TypeScript", "Supabase", "Recharts", "OpenAI"],
      timeline: "14 weeks",
      role: "Product design, frontend, data modelling",
    },
  },
  {
    slug: "lumen-landing",
    title: "Lumen SaaS Landing",
    client: "Lumen.ai",
    category: "Landing Page",
    description: "A high-converting landing page with motion sections, pricing table and Stripe-powered signup.",
    tags: ["TanStack Start", "Tailwind", "Framer Motion"],
    year: 2025,
    liveUrl: "#",
    gradient: "from-rose-500/30 via-orange-500/20 to-amber-500/30",
    metric: { label: "Page speed", value: "98/100" },
    caseStudy: {
      overview:
        "Lumen needed a launch page that told a crisp story and converted cold traffic from paid campaigns.",
      challenge:
        "The old page had a 1.4% signup rate and 4.1s LCP. Copy buried the value prop below three fold-heavy sections.",
      approach: [
        "Rewrote the narrative around a single outcome and matched it to a punchy hero.",
        "Built the page with SSR + partial hydration to keep JS under 60kb.",
        "Wired Stripe Checkout with plan pre-selection and post-signup nurture.",
      ],
      results: [
        { label: "Signup rate", value: "5.8%" },
        { label: "PageSpeed", value: "98/100" },
        { label: "LCP", value: "0.9s" },
      ],
      stack: ["TanStack Start", "Tailwind", "Framer Motion", "Stripe"],
      timeline: "3 weeks",
      role: "Copy direction, design, build",
    },
  },
  {
    slug: "nexnish-portfolio",
    title: "NexNish — Personal Brand",
    client: "Internal",
    category: "Branding",
    description: "Brand identity, logo system and tone of voice for the NexNish ecosystem.",
    tags: ["Branding", "Logo", "Design System"],
    year: 2025,
    gradient: "from-orange-500/30 via-amber-500/20 to-yellow-500/30",
  },
  {
    slug: "agency-wp",
    title: "Creators Agency WordPress",
    client: "Creators Agency",
    category: "WordPress",
    description: "Custom theme, ACF-driven editor and Elementor blocks for a fast-loading marketing site.",
    tags: ["WordPress", "Elementor", "ACF"],
    year: 2024,
    liveUrl: "#",
    gradient: "from-red-500/30 via-rose-500/20 to-orange-500/30",
    metric: { label: "Load time", value: "1.2s" },
    caseStudy: {
      overview:
        "Creators Agency wanted a marketing site their non-technical editors could update daily, without sacrificing speed.",
      challenge:
        "Off-the-shelf themes were bloated (5.8s LCP) and editors were scared to touch anything after a botched update.",
      approach: [
        "Built a lightweight custom theme with ACF-driven blocks matched to their content patterns.",
        "Set up Elementor as a safe zone for landing pages, with locked global styles.",
        "Configured object caching + Cloudflare rules for sub-second TTFB.",
      ],
      results: [
        { label: "Load time", value: "1.2s" },
        { label: "Editor confidence", value: "10/10" },
      ],
      stack: ["WordPress", "PHP", "ACF", "Elementor", "Cloudflare"],
      timeline: "5 weeks",
      role: "Theme development, editor UX, performance",
    },
  },
  {
    slug: "edutrek-platform",
    title: "EduTrek Learning Platform",
    client: "EduTrek",
    category: "Web App",
    description: "Course platform with video lessons, quizzes, certificates and SSLCommerz payments.",
    tags: ["React", "Node", "Postgres", "SSLCommerz"],
    year: 2024,
    liveUrl: "#",
    gradient: "from-amber-500/30 via-yellow-500/20 to-orange-500/30",
    metric: { label: "Students", value: "5k+" },
    caseStudy: {
      overview:
        "EduTrek needed a home-grown LMS to replace stitched-together tools and support Bengali-language courses.",
      challenge:
        "They were losing revenue to failed payments on international gateways and had no way to issue certificates.",
      approach: [
        "Built video, quiz, and progress modules with resumable playback.",
        "Integrated SSLCommerz for local card + mobile wallet payments.",
        "Auto-generated certificates as PDF with verifiable QR codes.",
      ],
      results: [
        { label: "Enrolled students", value: "5k+" },
        { label: "Payment success", value: "97%" },
        { label: "Refund rate", value: "-60%" },
      ],
      stack: ["React", "Node", "Postgres", "SSLCommerz", "S3"],
      timeline: "12 weeks",
      role: "End-to-end product build",
    },
  },
  {
    slug: "fitcoach-landing",
    title: "FitCoach Conversion Page",
    client: "FitCoach",
    category: "Landing Page",
    description: "Conversion-optimised landing with quiz funnel, testimonials and Calendly booking.",
    tags: ["Landing", "A/B Test", "Calendly"],
    year: 2024,
    gradient: "from-rose-500/30 via-red-500/20 to-orange-500/30",
    metric: { label: "Lead growth", value: "3.5x" },
    caseStudy: {
      overview:
        "FitCoach wanted more qualified booking calls from paid ads, not just cheap leads.",
      challenge:
        "The old form captured emails but only 4% of leads actually booked.",
      approach: [
        "Replaced the form with a 6-step quiz that scores fit.",
        "Only qualified leads see the Calendly step, filtering out noise.",
        "Built an A/B testing harness for hero copy and social proof.",
      ],
      results: [
        { label: "Booked calls", value: "3.5x" },
        { label: "Show-up rate", value: "82%" },
      ],
      stack: ["React", "Calendly", "PostHog"],
      timeline: "4 weeks",
      role: "Funnel design, build, experimentation",
    },
  },
  {
    slug: "homewares-store",
    title: "Homewares — Shopify Store",
    client: "Homewares BD",
    category: "E-commerce",
    description: "Custom Shopify theme with product configurator and Bengali/English bilingual UI.",
    tags: ["Shopify", "Liquid", "i18n"],
    year: 2024,
    liveUrl: "#",
    gradient: "from-orange-500/30 via-red-500/20 to-rose-500/30",
    metric: { label: "Avg. order value", value: "+28%" },
    caseStudy: {
      overview:
        "Homewares needed a bilingual Shopify store with a live product configurator for made-to-order furniture.",
      challenge:
        "Shopify's default theme couldn't handle variant explosions and lost sales on mobile.",
      approach: [
        "Built a custom Liquid theme with a JS-driven configurator that syncs to variants.",
        "Added seamless BN/EN language switching with correct SEO hreflang.",
        "Tuned mobile checkout — sticky CTA, saved carts, express payments.",
      ],
      results: [
        { label: "AOV", value: "+28%" },
        { label: "Mobile conversion", value: "+55%" },
      ],
      stack: ["Shopify", "Liquid", "JavaScript"],
      timeline: "6 weeks",
      role: "Theme, configurator, i18n",
    },
  },
];
