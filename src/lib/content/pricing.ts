// Built-in pricing content (defaults for the admin CMS).

export type Tier = {
  name: string;
  icon: string;
  tagline: string;
  price: { onetime: number; monthly: number };
  cta: string;
  highlight?: boolean;
  features: string[];
  notIncluded?: string[];
};

export const TIERS: Tier[] = [
  {
    name: "Starter",
    icon: "star",
    tagline: "Perfect for a high-converting landing page or lean brand launch.",
    price: { onetime: 18500, monthly: 3500 },
    cta: "Start with Starter",
    features: [
      "1 bespoke responsive landing page",
      "Mobile-first edge performance",
      "Advanced on-page SEO & Schema",
      "Contact form + WhatsApp direct hook",
      "2 rounds of revisions",
      "Delivery in 3–5 days",
    ],
    notIncluded: ["CMS / blog", "E-commerce", "Ongoing maintenance"],
  },
  {
    name: "Growth",
    icon: "rocket",
    tagline: "Full multi-page site with custom UI, SEO and CMS ready to convert.",
    price: { onetime: 45000, monthly: 8500 },
    highlight: true,
    cta: "Choose Growth",
    features: [
      "Up to 6 custom pages",
      "Custom UI + bespoke brand tokens",
      "Advanced SEO + automated sitemap",
      "Blog / CMS edge integration",
      "Analytics + Google Search Console",
      "3 rounds of revisions",
      "Delivery in 1–2 weeks",
      "30 days free dedicated support",
    ],
  },
  {
    name: "Scale",
    icon: "crown",
    tagline: "E-commerce, dashboards or complex full-stack web applications.",
    price: { onetime: 95000, monthly: 18000 },
    cta: "Talk about Scale",
    features: [
      "Unlimited pages architecture",
      "E-commerce or SaaS dashboard",
      "Auth, Supabase DB, bKash & Stripe",
      "99+ Core Web Vitals performance",
      "Priority 24/7 WhatsApp channel",
      "Unlimited revisions (scoped)",
      "Delivery in 2–4 weeks",
      "90 days free dedicated support",
    ],
  },
];

export const ADDONS = [
  { name: "Extra custom page", price: 3500 },
  { name: "Logo & full brand kit", price: 8500 },
  { name: "Copywriting (per page)", price: 2500 },
  { name: "Bangla + English (i18n)", price: 6000 },
  { name: "Migration from old platform", price: 7500 },
  { name: "Monthly maintenance & SLA", price: 5000 },
];

export const PRICING_FAQ = [
  {
    q: "Do you take partial payment?",
    a: "Yes — 50% upfront to start, 50% on delivery. For monthly plans we bill on the same date each month.",
  },
  {
    q: "Which payment methods do you accept?",
    a: "bKash, Nagad, Rocket, bank transfer for Bangladesh. Stripe / PayPal / Wise for international clients.",
  },
  {
    q: "Can I upgrade later?",
    a: "Absolutely. You only pay the difference — no penalty, no re-doing work.",
  },
  {
    q: "What if I don't like the result?",
    a: "Every plan includes revisions. If we still can't land it, you get a refund on the undelivered work.",
  },
  {
    q: "Do you offer discounts for students or startups?",
    a: "Yes — reach out via contact and mention your project. Case-by-case, no automatic coupon.",
  },
];
