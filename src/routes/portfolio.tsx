import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PORTFOLIO, PORTFOLIO_CATEGORIES, type PortfolioCategory } from "@/lib/portfolio";
import { Briefcase, ExternalLink, Sparkles, TrendingUp, Star, Quote } from "lucide-react";
import { AnimatedCounter } from "@/components/util/AnimatedCounter";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — NexNish" },
      {
        name: "description",
        content:
          "Selected work by NexNish — web apps, e-commerce stores, landing pages and brands we've shipped for clients around the world.",
      },
      { property: "og:title", content: "Portfolio — NexNish" },
      {
        property: "og:description",
        content: "Selected web apps, e-commerce stores, landing pages and brands shipped by NexNish.",
      },
      { property: "og:url", content: "https://nexnish.lovable.app/portfolio" },
      ...ogImageMeta(ogImageUrl({ title: "Our Portfolio", subtitle: "Web apps, e-commerce, landing pages & brands we've shipped.", tag: "Portfolio" })),
    ],

    links: [{ rel: "canonical", href: "https://nexnish.lovable.app/portfolio" }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Portfolio", path: "/portfolio" },
        ]),
      ),
    ],
  }),
  component: PortfolioPage,
});

type Filter = PortfolioCategory | "All";

function PortfolioPage() {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return PORTFOLIO.filter((p) => {
      const matchesCat = filter === "All" || p.category === filter;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [filter, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      {/* Hero */}
      <header className="mx-auto max-w-3xl text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
          <Briefcase className="h-3.5 w-3.5" /> Portfolio
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
          Work we're <span className="gradient-text">proud of</span>
        </h1>
        <p className="mt-4 text-sm text-muted-foreground sm:text-base">
          A selection of projects we've shipped — from quick landing pages to full-scale platforms.
        </p>
      </header>

      {/* Stats */}
      <div className="mt-10 grid gap-3 sm:grid-cols-4">
        {[
          { value: "50+", label: "Projects shipped" },
          { value: "30+", label: "Happy clients" },
          { value: "12", label: "Countries" },
          { value: "4.9★", label: "Avg. rating" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border bg-card/60 p-4 text-center"
          >
            <div className="gradient-text font-display text-2xl font-bold">
              <AnimatedCounter value={s.value} />
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {PORTFOLIO_CATEGORIES.map((c) => {
            const active = filter === c.key;
            return (
              <button
                key={c.key}
                onClick={() => setFilter(c.key as Filter)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "border-primary bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-elevated"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects…"
          className="w-full rounded-full border border-border bg-card px-4 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary sm:w-72"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-border bg-card/40 py-20 text-center text-muted-foreground">
          No projects match your search.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article
              key={p.slug}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
            >
              {/* Cover */}
              <div
                className={`relative h-44 overflow-hidden bg-gradient-to-br ${p.gradient}`}
              >
                <div className="absolute inset-0 grid place-items-center">
                  <span className="font-display text-3xl font-bold text-foreground/30">
                    {p.client
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                </div>
                <span className="absolute left-4 top-4 rounded-full bg-background/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground backdrop-blur">
                  {p.category}
                </span>
                <span className="absolute right-4 top-4 rounded-full bg-background/80 px-2.5 py-1 text-[10px] font-semibold text-muted-foreground backdrop-blur">
                  {p.year}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {p.client}
                </p>
                <h2 className="mt-1 font-display text-lg font-semibold">{p.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-border bg-background/40 px-2.5 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  {p.metric ? (
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <div>
                        <div className="font-display text-sm font-bold">{p.metric.value}</div>
                        <div className="text-[10px] text-muted-foreground">{p.metric.label}</div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">Case study</span>
                  )}
                  {p.liveUrl ? (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-foreground transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground"
                    >
                      Visit <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground">
                      Internal
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Testimonial */}
      <section className="mt-20 rounded-3xl border border-border bg-card/60 p-8 sm:p-12">
        <Quote className="h-8 w-8 text-primary" />
        <p className="mt-4 font-display text-xl leading-relaxed sm:text-2xl">
          "NexNish delivered far beyond what we expected — fast, thoughtful, and genuinely invested in our success. Easily the best team we've worked with."
        </p>
        <div className="mt-6 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-[image:var(--gradient-sunset)] font-bold text-primary-foreground">
            A
          </div>
          <div>
            <div className="text-sm font-semibold">Arif Hossain</div>
            <div className="text-xs text-muted-foreground">Founder, ShopNest BD</div>
          </div>
          <div className="ml-auto flex gap-0.5 text-primary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mt-12 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <Sparkles className="mx-auto h-7 w-7" />
        <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Ready to be our next success story?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          Tell us about your project and we'll get back with a plan within 24 hours.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
        >
          Start a project →
        </Link>
      </section>
    </div>
  );
}
