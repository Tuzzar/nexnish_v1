import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "./Section";
import { useCms } from "@/lib/cms/context";

export function PopularTools() {
  const TOOLS = useCms().tools.slice(0, 6);
  if (!TOOLS.length) return null;
  return (
    <Section>
      <SectionHeader
        eyebrow="Tools"
        titleKey="section.tools.title"
        subKey="section.tools.sub"
        to="/tools"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <Link
            key={t.title}
            to={t.to}
            className="card-sweep group flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-elevated"
          >
            <div className="relative z-[2] grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground">
              <t.icon className="h-5 w-5" />
            </div>
            <div className="relative z-[2] flex-1">
              <p className="font-display text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                {t.title}
              </p>
              <p className="text-xs font-medium text-muted-foreground">Free · No signup</p>
            </div>
            <span className="relative z-[2] font-semibold text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary">
              →
            </span>
          </Link>
        ))}
      </div>
      <div className="mt-10 flex justify-center">
        <Link
          to="/tools"
          className="group inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-6 py-3 text-sm font-semibold text-foreground shadow-soft transition-all hover:border-primary/50 hover:shadow-glow hover:-translate-y-0.5"
        >
          View all tools
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 text-primary" />
        </Link>
      </div>
    </Section>
  );
}
