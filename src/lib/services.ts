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
  /** Longer pitch shown on the service page. */
  overview: string;
  /** Concrete deliverables the client receives. */
  deliverables: string[];
  idealFor: string[];
  faq: { q: string; a: string }[];
  /** Portfolio project slugs to show as related work (falls back to recent work). */
  relatedProjects: string[];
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
    startingPrice: 38000,
    duration: "1–3 weeks",
    icon: Globe,
    color: "from-orange-500/25 to-amber-500/10",
    badge: "Popular",
    features: ["Responsive design", "SEO ready", "Lightning fast", "Free 1-month support"],
    overview:
      "A custom website built on a modern stack (React 19, TanStack Start, Tailwind) that loads fast, ranks well and is easy to grow. No page-builder bloat — clean code you fully own.",
    deliverables: [
      "Custom UI designed around your brand",
      "Up to 6 responsive pages",
      "On-page SEO, meta tags & schema markup",
      "Contact form + WhatsApp integration",
      "Deployment on a fast edge host",
      "Full source code & GitHub repository handover",
      "30 days of free post-launch bug fixing",
    ],
    idealFor: [
      "Businesses replacing a slow or outdated website",
      "Startups that need a site that scales with them",
      "Brands that want something better than a template",
    ],
    faq: [
      {
        q: "Can I update the content myself?",
        a: "Yes. We can add a simple CMS or blog so you can edit text, images and posts without touching code.",
      },
      {
        q: "Do you provide hosting and a domain?",
        a: "We deploy to a fast host and help you connect your domain. Hosting and domain costs are billed by the provider directly to you, so you stay in control.",
      },
    ],
    relatedProjects: ["nuqtah-institute", "byat-al-qalam", "osman-al-ahnaf"],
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
    overview:
      "Custom WordPress themes and plugins built properly — fast, secure and easy for your team to manage, without stacking dozens of heavy plugins.",
    deliverables: [
      "Custom theme matched to your design",
      "Essential plugin setup & configuration",
      "Speed optimisation (caching, image compression)",
      "Security hardening & backups",
      "Admin training walkthrough",
      "30 days of free post-launch bug fixing",
    ],
    idealFor: [
      "Teams already comfortable with WordPress",
      "Content-heavy sites and blogs",
      "Businesses moving off a slow page-builder theme",
    ],
    faq: [
      {
        q: "Can you fix my existing WordPress site?",
        a: "Yes — we can audit, speed up and secure an existing site, or rebuild the theme if it's beyond repair.",
      },
      {
        q: "Will I be locked into a paid theme?",
        a: "No. We build a custom theme you own outright.",
      },
    ],
    relatedProjects: [],
  },
  {
    slug: "ecommerce-setup",
    title: "E-commerce Setup",
    description: "Launch your online store with Shopify, WooCommerce or custom stack.",
    category: "Development",
    startingPrice: 58000,
    duration: "2–4 weeks",
    icon: ShoppingBag,
    color: "from-emerald-500/25 to-teal-500/10",
    features: ["Product catalog", "Payment gateway", "Shipping integration", "Order management"],
    overview:
      "An online store built to sell in Bangladesh and beyond — product catalog, cart, checkout with bKash, Nagad and cards, and an admin panel to manage orders.",
    deliverables: [
      "Product catalog with categories & search",
      "Cart and one-page checkout",
      "bKash, Nagad & card payment integration",
      "Courier / shipping integration",
      "Order management dashboard",
      "Full source code & admin access",
      "30 days of free post-launch bug fixing",
    ],
    idealFor: [
      "F-commerce sellers moving off Facebook-only sales",
      "Brands launching their first online store",
      "Stores outgrowing Shopify or WooCommerce limits",
    ],
    faq: [
      {
        q: "Shopify, WooCommerce or custom?",
        a: "We recommend based on your size and budget. Shopify/WooCommerce are faster to launch; custom gives you full control and no monthly platform fees.",
      },
      {
        q: "Can you integrate Pathao, Steadfast or RedX?",
        a: "Yes, we integrate with popular Bangladeshi courier APIs so orders can be booked from your dashboard.",
      },
    ],
    relatedProjects: ["nuqtah-naturals", "ibn-mobarak-art-gallery", "withu-bd"],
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
    overview:
      "Monthly SEO focused on what actually moves rankings — technical fixes, on-page optimisation and content guidance — with clear monthly reports so you see the progress.",
    deliverables: [
      "Technical SEO audit & fixes",
      "Keyword research for your market",
      "On-page optimisation (titles, meta, headings, schema)",
      "Content recommendations",
      "Monthly ranking & traffic report",
    ],
    idealFor: [
      "Businesses getting little organic traffic",
      "New sites that need a strong SEO foundation",
      "Sites that dropped in rankings",
    ],
    faq: [
      {
        q: "How soon will I see results?",
        a: "Technical fixes can help within weeks, but meaningful ranking growth usually takes 3–6 months of consistent work.",
      },
      {
        q: "Can I cancel anytime?",
        a: "Yes. Monthly plans can be cancelled before the next billing date.",
      },
    ],
    relatedProjects: [],
  },
  {
    slug: "landing-page-design",
    title: "Landing Page Design",
    description: "High-converting, beautifully crafted landing pages that sell.",
    category: "Design",
    startingPrice: 18500,
    duration: "3–7 days",
    icon: Layout,
    color: "from-violet-500/25 to-indigo-500/10",
    badge: "Fast",
    features: ["Conversion-focused", "A/B test ready", "Mobile-first", "CMS integration"],
    overview:
      "A single, focused page built to convert — for a product launch, ad campaign or lead generation. Clear message, fast load, and a strong call to action.",
    deliverables: [
      "Conversion-focused copy structure",
      "Custom responsive design",
      "Fast-loading build (mobile-first)",
      "Lead form or WhatsApp CTA",
      "Analytics & pixel setup",
      "2 rounds of revisions",
    ],
    idealFor: [
      "Product or course launches",
      "Paid ad campaigns (Facebook, Google)",
      "Validating a new business idea quickly",
    ],
    faq: [
      {
        q: "Do you write the copy?",
        a: "We structure the page and refine your copy. Full copywriting is available as an add-on.",
      },
      {
        q: "Can it connect to my CRM or email tool?",
        a: "Yes — forms can send leads to email, Google Sheets, or most CRMs.",
      },
    ],
    relatedProjects: [],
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
    overview:
      "We keep your website updated, backed up, secure and online — so you can focus on running your business instead of worrying about your site.",
    deliverables: [
      "Regular backups",
      "Security updates & patches",
      "Uptime monitoring",
      "Small content updates",
      "Priority support over WhatsApp",
    ],
    idealFor: [
      "Businesses without an in-house developer",
      "Sites we've built for you",
      "WordPress sites that need regular updates",
    ],
    faq: [
      {
        q: "Do you maintain sites you didn't build?",
        a: "Yes, after a quick audit to understand the setup.",
      },
      {
        q: "What counts as a small update?",
        a: "Text, image and minor layout changes. Bigger features are quoted separately.",
      },
    ],
    relatedProjects: [],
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
    overview:
      "Most visitors are on their phones. We redesign your existing site so it looks and works perfectly on every screen size — without rebuilding from scratch.",
    deliverables: [
      "Mobile-first layout redesign",
      "Touch-friendly navigation & buttons",
      "Cross-browser and device testing",
      "Image and font optimisation for mobile",
    ],
    idealFor: [
      "Sites that look broken on phones",
      "Businesses with high mobile bounce rates",
      "Older sites that aren't ready for a full rebuild",
    ],
    faq: [
      {
        q: "Will my content change?",
        a: "No — we keep your content and improve how it's laid out on smaller screens.",
      },
    ],
    relatedProjects: [],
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
    overview:
      "A slow site loses visitors and rankings. We find what's slowing you down and fix it — images, scripts, caching and hosting — to improve Core Web Vitals.",
    deliverables: [
      "Before/after Lighthouse & Core Web Vitals report",
      "Image optimisation (WebP/AVIF, lazy loading)",
      "Caching and CDN setup",
      "Code splitting & script cleanup",
    ],
    idealFor: [
      "Sites with poor PageSpeed scores",
      "Stores losing sales to slow checkout",
      "Sites that dropped in Google rankings",
    ],
    faq: [
      {
        q: "Do you guarantee a specific score?",
        a: "We share before/after scores and target the biggest wins. Exact scores depend on your platform and third-party scripts.",
      },
    ],
    relatedProjects: [],
  },
];

export function getService(slug: string) {
  return SERVICES.find((s) => s.slug === slug);
}
