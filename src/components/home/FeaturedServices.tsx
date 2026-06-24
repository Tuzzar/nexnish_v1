import { Globe, ShoppingBag, Search, Layout, Wrench, Code } from "lucide-react";
import { Section, SectionHeader } from "./Section";

const SERVICES = [
  { icon: Globe, title: "Web Development", desc: "Modern React, Next, TanStack apps." },
  { icon: Code, title: "WordPress Development", desc: "Custom themes, plugins, performance." },
  { icon: ShoppingBag, title: "E-commerce Setup", desc: "Shopify, WooCommerce, Stripe ready." },
  { icon: Search, title: "SEO Optimization", desc: "Rank higher, convert more visitors." },
  { icon: Layout, title: "Landing Page Design", desc: "High-converting, beautifully crafted." },
  { icon: Wrench, title: "Website Maintenance", desc: "Updates, security, monitoring." },
];

export function FeaturedServices() {
  return (
    <Section className="border-y border-border/60 bg-surface/40">
      <SectionHeader eyebrow="Services" titleKey="section.services.title" subKey="section.services.sub" to="/services" />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => (
          <div key={s.title} className="group relative bg-card p-7 transition-colors hover:bg-surface-elevated">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-[image:var(--gradient-sunset)] shadow-glow">
              <s.icon className="h-5 w-5 text-primary-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold">{s.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
