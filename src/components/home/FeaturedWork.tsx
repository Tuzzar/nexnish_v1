import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Section, SectionHeader } from "./Section";
import { useCms } from "@/lib/cms/context";

export function FeaturedWork() {
  const { portfolio } = useCms();
  const featured = portfolio.filter((p) => p.featured);
  const WORK = (featured.length ? featured : portfolio).slice(0, 3);
  if (!WORK.length) return null;
  return (
    <Section>
      <SectionHeader
        eyebrow="Portfolio"
        titleKey="section.work.title"
        subKey="section.work.sub"
        to="/portfolio"
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {WORK.map((p) => (
          <Link
            key={p.slug}
            to="/portfolio/$slug"
            params={{ slug: p.slug }}
            className="group overflow-hidden rounded-2xl border border-border/80 bg-card shadow-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-elevated"
          >
            <div className="relative overflow-hidden">
              <img
                src={p.image}
                alt={`${p.title} website`}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur">
                {p.category}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3 p-5">
              <div>
                <h3 className="font-display text-lg font-semibold transition-colors group-hover:text-primary">
                  {p.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              </div>
              <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
