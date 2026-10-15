import { Link } from "@tanstack/react-router";
import { useCms } from "@/lib/cms/context";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { Section, SectionHeader } from "./Section";

export function FeaturedServices() {
  const { services } = useCms();
  const featured = services.filter((s) => s.featured);
  const list = (featured.length ? featured : services).slice(0, 6);
  if (!list.length) return null;
  return (
    <Section className="bg-surface/30">
      <SectionHeader
        eyebrow="Services"
        titleKey="section.services.title"
        subKey="section.services.sub"
        to="/services"
      />
      <div className="grid gap-px overflow-hidden rounded-2xl border border-border/80 bg-border/80 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <Link
            key={s.slug}
            to="/services/$slug"
            params={{ slug: s.slug }}
            className="group relative bg-card p-7 transition-colors hover:bg-surface-elevated flex flex-col"
          >
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-[image:var(--gradient-sunset)] shadow-glow">
              <CmsIcon name={s.icon} className="h-5 w-5 text-primary-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              {s.title}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{s.description}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}
