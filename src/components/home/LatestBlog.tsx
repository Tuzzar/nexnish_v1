import { Link } from "@tanstack/react-router";
import { Section, SectionHeader } from "./Section";

const POSTS = [
  { tag: "AI", title: "Building useful AI features without the hype", date: "Jun 18, 2026", read: "6 min" },
  { tag: "Tutorial", title: "From idea to launch — the 14-day product playbook", date: "Jun 12, 2026", read: "9 min" },
  { tag: "Marketing", title: "SEO basics that still move the needle in 2026", date: "Jun 03, 2026", read: "7 min" },
];

export function LatestBlog() {
  return (
    <Section className="border-y border-border/60 bg-surface/40">
      <SectionHeader eyebrow="Blog" titleKey="section.blog.title" subKey="section.blog.sub" to="/blog" />
      <div className="grid gap-6 lg:grid-cols-3">
        {POSTS.map((p) => (
          <Link
            key={p.title}
            to="/blog"
            className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
          >
            <div className="relative h-44 overflow-hidden bg-[image:var(--gradient-sunset)] opacity-95">
              <div
                className="absolute inset-0 opacity-25 mix-blend-overlay"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 30% 40%, white, transparent 50%), radial-gradient(circle at 70% 70%, white, transparent 40%)",
                }}
              />
              <span className="absolute left-4 top-4 rounded-full bg-background/90 text-foreground px-3 py-1 text-xs font-semibold shadow-soft backdrop-blur">
                {p.tag}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-display text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                {p.title}
              </h3>
              <div className="mt-auto pt-5 text-xs font-medium text-muted-foreground">
                {p.date} · {p.read}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
