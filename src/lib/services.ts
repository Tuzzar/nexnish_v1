import {
  Globe,
  Code,
  ShoppingBag,
  Search,
  Layout,
  Wrench,
  Smartphone,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type ServiceCategory = "Development" | "Design" | "Marketing" | "Support";

export type Service = {
  slug: string;
  title: string;
  description: string;
  category: ServiceCategory;
  startingPrice: number;
  duration: string;
  icon: LucideIcon;
  color: string;
  features: string[];
  badge?: string;
};

export const SERVICE_CATEGORIES: { key: ServiceCategory | "All"; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Development", label: "Development" },
  { key: "Design", label: "Design" },
  { key: "Marketing", label: "Marketing" },
  { key: "Support", label: "Support" },
];

export const SERVICES: Service[] = [
  {
    slug: "web-development",
    title: "Web Development",
    description: "Modern, blazing-fast websites built with React 19, Vite and TanStack Start.",
    category: "Development",
    startingPrice: 35000,
    duration: "1–3 weeks",
    icon: Globe,
    color: "from-orange-500/25 to-amber-500/10",
    badge: "Popular",
    features: ["Responsive design", "SEO ready", "Lightning fast", "Free 1-month support"],
  },
  {
    slug: "wordpress-development",
    title: "WordPress Development",
    description: "Custom themes, plugins and performance tuning for WordPress.",
    category: "Development",
    startingPrice: 25000,
    duration: "1–2 weeks",
    icon: Code,
    color: "from-sky-500/25 to-blue-500/10",
    features: ["Custom theme", "Plugin setup", "Speed optimization", "Security hardening"],
  },
  {
    slug: "ecommerce-setup",
    title: "E-commerce Setup",
    description: "Launch your online store with Shopify, WooCommerce or custom stack.",
    category: "Development",
    startingPrice: 48000,
    duration: "2–4 weeks",
    icon: ShoppingBag,
    color: "from-emerald-500/25 to-teal-500/10",
    features: ["Product catalog", "Payment gateway", "Shipping integration", "Order management"],
  },
  {
    slug: "seo-optimization",
    title: "SEO Optimization",
    description: "Rank higher, drive organic traffic and convert more visitors.",
    category: "Marketing",
    startingPrice: 18000,
    duration: "Monthly",
    icon: Search,
    color: "from-fuchsia-500/25 to-rose-500/10",
    features: ["Keyword research", "On-page SEO", "Technical audit", "Monthly reports"],
  },
  {
    slug: "landing-page-design",
    title: "Landing Page Design",
    description: "High-converting, beautifully crafted landing pages that sell.",
    category: "Design",
    startingPrice: 15000,
    duration: "3–7 days",
    icon: Layout,
    color: "from-violet-500/25 to-indigo-500/10",
    badge: "Fast",
    features: ["Conversion-focused", "A/B test ready", "Mobile-first", "CMS integration"],
  },
  {
    slug: "website-maintenance",
    title: "Website Maintenance",
    description: "Updates, backups, security and uptime monitoring on autopilot.",
    category: "Support",
    startingPrice: 8000,
    duration: "Monthly",
    icon: Wrench,
    color: "from-amber-500/25 to-yellow-500/10",
    features: ["Daily backups", "Security patches", "Uptime monitoring", "Priority support"],
  },
  {
    slug: "mobile-responsive-redesign",
    title: "Mobile Responsive Redesign",
    description: "Make your existing site look perfect on every device.",
    category: "Design",
    startingPrice: 16000,
    duration: "1 week",
    icon: Smartphone,
    color: "from-rose-500/25 to-pink-500/10",
    features: ["Mobile-first layout", "Touch optimized", "Cross-browser tested", "Fast loading"],
  },
  {
    slug: "performance-optimization",
    title: "Performance Optimization",
    description: "Speed up your site, improve Core Web Vitals and Lighthouse scores.",
    category: "Support",
    startingPrice: 12000,
    duration: "3–5 days",
    icon: Zap,
    color: "from-orange-400/25 to-red-500/10",
    badge: "New",
    features: ["Image optimization", "Caching setup", "Code splitting", "CDN integration"],
  },
];
