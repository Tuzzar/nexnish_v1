export type PortfolioCategory = "Web App" | "E-commerce" | "Landing Page" | "WordPress" | "Branding";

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
  },
];
