import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ShieldCheck, Star, Rocket, Crown, HelpCircle } from "lucide-react";
import { useState } from "react";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Website Design Pricing in Bangladesh (BDT) | NexNish" },
      {
        name: "description",
        content:
          "Simple, transparent pricing for NexNish services. Starter, Growth and Scale tiers with monthly or one-time options.",
      },
      { property: "og:title", content: "Pricing — NexNish" },
      {
        property: "og:description",
        content: "Transparent tiers for web development, design and growth services.",
      },
      { property: "og:url", content: `${SITE_URL}/pricing` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Simple, honest pricing",
          subtitle: "Starter · Growth · Scale — pick what fits.",
          tag: "Pricing",
        }),
      ),
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/pricing` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Pricing", path: "/pricing" },
        ]),
      ),
    ],
  }),
  component: PricingPage,
});

type Billing = "onetime" | "monthly";

type Tier = {
  name: string;
  icon: typeof Star;
  tagline: string;
  price: { onetime: number; monthly: number };
  cta: string;
  highlight?: boolean;
  features: string[];
  notIncluded?: string[];
};

const TIERS: Tier[] = [
  {
    name: "Starter",
    icon: Star,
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
    icon: Rocket,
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
    icon: Crown,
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

const ADDONS = [
  { name: "Extra custom page", price: 3500 },
  { name: "Logo & full brand kit", price: 8500 },
  { name: "Copywriting (per page)", price: 2500 },
  { name: "Bangla + English (i18n)", price: 6000 },
  { name: "Migration from old platform", price: 7500 },
  { name: "Monthly maintenance & SLA", price: 5000 },
];

const FAQ = [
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

function PricingPage() {
  const [billing, setBilling] = useState<Billing>("onetime");

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      {/* Hero */}
      <header className="mx-auto max-w-3xl text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
          <ShieldCheck className="h-3.5 w-3.5" /> Pricing
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Simple, honest <span className="gradient-text">pricing</span>
        </h1>
        <p className="mt-4 text-muted-foreground">
          Pick a tier that matches your stage. No hidden fees, cancel monthly plans anytime.
        </p>

        {/* Billing toggle */}
        <div className="mt-8 inline-flex rounded-full border border-border bg-card p-1">
          {(["onetime", "monthly"] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              className={`rounded-full px-5 py-1.5 text-sm font-semibold transition-all ${
                billing === b
                  ? "bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-elevated"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {b === "onetime" ? "One-time" : "Monthly"}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {billing === "monthly" ? "Care plan billed monthly, cancel anytime." : "One-time project fee, 50% upfront."}
        </p>
      </header>

      {/* Tiers */}
      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {TIERS.map((t) => {
          const Icon = t.icon;
          const price = billing === "monthly" ? t.price.monthly : t.price.onetime;
          return (
            <article
              key={t.name}
              className={`relative flex flex-col rounded-3xl border p-7 transition-all ${
                t.highlight
                  ? "border-primary/60 bg-card shadow-elevated lg:-translate-y-2"
                  : "border-border bg-card/60 hover:border-primary/30"
              }`}
            >
              {t.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[image:var(--gradient-sunset)] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary-foreground shadow-glow">
                  Most popular
                </span>
              )}
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-[image:var(--gradient-sunset)] shadow-glow">
                <Icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <h2 className="font-display text-xl font-bold">{t.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.tagline}</p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="gradient-text font-display text-4xl font-bold">৳ {price.toLocaleString()}</span>
                <span className="text-sm text-muted-foreground">
                  {billing === "monthly" ? "/mo" : " one-time"}
                </span>
              </div>

              <Link
                to="/contact"
                className={`mt-6 inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                  t.highlight
                    ? "bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-elevated hover:-translate-y-0.5"
                    : "border border-border bg-accent text-foreground hover:border-primary/40"
                }`}
              >
                {t.cta} →
              </Link>

              <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="text-foreground/90">{f}</span>
                  </li>
                ))}
                {t.notIncluded?.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground/70 line-through">
                    <span className="mt-0.5 h-4 w-4 shrink-0 text-center">–</span>
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      {/* Add-ons */}
      <section className="mt-20">
        <div className="mb-8 text-center">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Add-ons</h2>
          <p className="mt-2 text-sm text-muted-foreground">Bolt on extras to any tier.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ADDONS.map((a) => (
            <div
              key={a.name}
              className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm transition-colors hover:border-primary/40"
            >
              <span className="text-foreground/90">{a.name}</span>
              <span className="gradient-text font-display font-bold">+৳ {a.price.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-20">
        <div className="mb-8 text-center">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Frequently asked</h2>
        </div>
        <div className="mx-auto max-w-3xl divide-y divide-border rounded-2xl border border-border bg-card">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-5 py-4 open:bg-accent/30">
              <summary className="flex cursor-pointer items-start justify-between gap-4 text-sm font-semibold">
                <span className="flex items-start gap-2">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {f.q}
                </span>
                <span className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 pl-6 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-20 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">Not sure which plan fits?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          Tell us about your project and we'll recommend the smallest plan that gets the job done.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
        >
          Get a free quote →
        </Link>
      </section>
    </div>
  );
}
