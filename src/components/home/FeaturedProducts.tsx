import { Link } from "@tanstack/react-router";
import { getProductCover } from "@/lib/product-covers";
import { Section, SectionHeader } from "./Section";

const PRODUCTS = [
  { slug: "startup-pitch-deck-kit", title: "Startup Pitch Deck Kit", category: "Templates", price: "৳ 4,500" },
  { slug: "100-ai-prompt-library", title: "100 AI Prompt Library", category: "Prompts", price: "৳ 2,490" },
  { slug: "brand-identity-pack", title: "Brand Identity Pack", category: "Templates", price: "৳ 6,500" },
  { slug: "react-boilerplate-pro", title: "React Boilerplate Pro", category: "Scripts", price: "৳ 5,900" },
];

export function FeaturedProducts() {
  return (
    <Section>
      <SectionHeader eyebrow="Products" titleKey="section.products.title" subKey="section.products.sub" to="/products" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((p) => (
          <Link
            key={p.slug}
            to="/products/$slug"
            params={{ slug: p.slug }}
            className="card-sweep group relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-elevated"
          >
            <div className="relative z-[2] mb-5 h-36 w-full overflow-hidden rounded-xl border border-border/60 bg-muted/20">
              <img
                src={getProductCover(p.slug)}
                alt={p.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-40 pointer-events-none" />
            </div>
            <p className="relative z-[2] text-xs font-bold uppercase tracking-wider text-primary">{p.category}</p>
            <h3 className="relative z-[2] mt-1.5 font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">{p.title}</h3>
            <div className="relative z-[2] mt-auto pt-4 flex items-center justify-between">
              <span className="gradient-text font-display text-xl font-bold">{p.price}</span>
              <span className="text-xs font-semibold text-muted-foreground group-hover:text-primary transition-colors">View →</span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
