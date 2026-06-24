import { FileText, Sparkles, Image as ImageIcon, Code2 } from "lucide-react";
import { Section, SectionHeader } from "./Section";

const PRODUCTS = [
  { icon: FileText, title: "Startup Pitch Deck Kit", category: "Templates", price: "$29", color: "from-orange-500/20 to-amber-500/10" },
  { icon: Sparkles, title: "100 AI Prompt Library", category: "Prompts", price: "$19", color: "from-fuchsia-500/20 to-rose-500/10" },
  { icon: ImageIcon, title: "Brand Identity Pack", category: "Templates", price: "$49", color: "from-amber-500/20 to-yellow-500/10" },
  { icon: Code2, title: "React Boilerplate Pro", category: "Scripts", price: "$39", color: "from-orange-400/20 to-red-500/10" },
];

export function FeaturedProducts() {
  return (
    <Section>
      <SectionHeader eyebrow="Products" titleKey="section.products.title" subKey="section.products.sub" to="/products" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((p) => (
          <article
            key={p.title}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
          >
            <div className={`mb-5 grid h-32 place-items-center rounded-xl bg-gradient-to-br ${p.color}`}>
              <p.icon className="h-10 w-10 text-foreground/70" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{p.category}</p>
            <h3 className="mt-1 font-display text-lg font-semibold">{p.title}</h3>
            <div className="mt-4 flex items-center justify-between">
              <span className="gradient-text font-display text-xl font-bold">{p.price}</span>
              <span className="text-xs text-muted-foreground group-hover:text-primary">View →</span>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
