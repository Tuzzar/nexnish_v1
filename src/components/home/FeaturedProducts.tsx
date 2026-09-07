import { Link } from "@tanstack/react-router";
import { FileText, Sparkles, Image as ImageIcon, Code2 } from "lucide-react";
import { Section, SectionHeader } from "./Section";

const PRODUCTS = [
  { icon: FileText, title: "Startup Pitch Deck Kit", category: "Templates", price: "৳ 1,500", color: "from-orange-500/20 to-amber-500/10" },
  { icon: Sparkles, title: "100 AI Prompt Library", category: "Prompts", price: "৳ 990", color: "from-fuchsia-500/20 to-rose-500/10" },
  { icon: ImageIcon, title: "Brand Identity Pack", category: "Templates", price: "৳ 2,500", color: "from-amber-500/20 to-yellow-500/10" },
  { icon: Code2, title: "React Boilerplate Pro", category: "Scripts", price: "৳ 1,990", color: "from-orange-400/20 to-red-500/10" },
];

export function FeaturedProducts() {
  return (
    <Section>
      <SectionHeader eyebrow="Products" titleKey="section.products.title" subKey="section.products.sub" to="/products" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((p) => (
          <Link
            key={p.title}
            to="/products"
            className="card-sweep group relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-elevated"
          >
            <div className={`relative z-[2] mb-5 grid h-32 place-items-center rounded-xl bg-gradient-to-br ${p.color}`}>
              <p.icon className="h-10 w-10 text-foreground transition-transform duration-500 group-hover:scale-110" />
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
