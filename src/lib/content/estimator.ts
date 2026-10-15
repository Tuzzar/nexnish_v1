// Built-in project estimator options (defaults for the admin CMS).

export interface ProjectType {
  id: string;
  name: string;
  desc: string;
  basePrice: number;
  baseDays: number;
}

export interface Addon {
  id: string;
  name: string;
  price: number;
  extraDays: number;
}

export const PROJECT_TYPES: ProjectType[] = [
  {
    id: "landing",
    name: "High-Converting Landing Page",
    desc: "Single page optimized for conversions, marketing campaigns, or product launches.",
    basePrice: 18500,
    baseDays: 4,
  },
  {
    id: "business",
    name: "Business Multi-Page Website",
    desc: "Up to 6 pages with responsive UI, brand identity, service showcases, and CMS.",
    basePrice: 38000,
    baseDays: 9,
  },
  {
    id: "ecommerce",
    name: "Custom E-Commerce Store",
    desc: "Full online store with catalog, cart, checkout, order tracker, and inventory sync.",
    basePrice: 58000,
    baseDays: 14,
  },
  {
    id: "saas",
    name: "Custom SaaS / Web Application",
    desc: "Complex interactive dashboard, user authentication, role management, and database.",
    basePrice: 95000,
    baseDays: 21,
  },
];

export const ESTIMATOR_ADDONS: Addon[] = [
  { id: "payments", name: "bKash, Nagad & Stripe Gateway", price: 8000, extraDays: 2 },
  { id: "cms", name: "Custom CMS & Markdown Blog", price: 7000, extraDays: 2 },
  { id: "ai", name: "AI Features / Custom Chatbot", price: 15000, extraDays: 3 },
  { id: "seo", name: "Advanced Technical SEO & Schema", price: 6500, extraDays: 1 },
  { id: "branding", name: "Full UI Kit & Brand Styleguide", price: 12000, extraDays: 2 },
  { id: "rush", name: "Express Rush Priority Delivery", price: 10000, extraDays: -3 },
];
