import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useCms } from "@/lib/cms/context";
import { ArrowRight, Briefcase, ExternalLink, Rocket } from "lucide-react";
import { AnimatedCounter } from "@/components/util/AnimatedCounter";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/portfolio/")({
  head: () => ({
    meta: [
      { title: "Portfolio — Real Websites We've Designed & Built | NexNish" },
      {
        name: "description",
        content:
          "Selected work by NexNish — web apps, e-commerce stores, landing pages and brands we've shipped for clients around the world.",
      },
      { property: "og:title", content: "Portfolio — NexNish" },
      {
        property: "og:description",
        content:
          "Selected web apps, e-commerce stores, landing pages and brands shipped by NexNish.",
      },
      { property: "og:url", content: `${SITE_URL}/portfolio` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Our Portfolio",
          subtitle: "Web apps, e-commerce, landing pages & brands we've shipped.",
          tag: "Portfolio",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: `${SITE_URL}/portfolio` }],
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

type Filter = string;

function PortfolioPage() {
  const { portfolio: PORTFOLIO } = useCms();
  const PORTFOLIO_CATEGORIES = useMemo(
    () => [
      { key: "All", label: "All" },
      ...[...new Set(PORTFOLIO.map((p) => p.category))].map((c) => ({ key: c, label: c })),
    ],
    [PORTFOLIO],
  );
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
  }, [filter, query, PORTFOLIO]);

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
          Real, live websites we've designed and built — e-commerce stores, institutes, studios and
          portfolios.
        </p>
      </header>

      {/* Stats */}
      <div className="mt-10 grid gap-3 sm:grid-cols-4">
        {[
          { value: String(PORTFOLIO.length), label: "Live projects" },
          { value: String(PORTFOLIO.filter((p) => p.caseStudy).length), label: "Case studies" },
          { value: String(PORTFOLIO_CATEGORIES.length - 1), label: "Industries" },
          { value: "100%", label: "Code ownership" },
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
              <div className={`relative h-48 overflow-hidden bg-gradient-to-br ${p.gradient}`}>
                <img
                  src={p.image}
                  alt={`${p.title} website`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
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

                <div className="mb-5 mt-4 flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-border bg-background/40 px-2.5 py-0.5 text-[11px] text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-4">
                  {p.liveUrl ? (
                    <a
                      href={p.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary"
                    >
                      Live site <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span />
                  )}
                  <Link
                    to="/portfolio/$slug"
                    params={{ slug: p.slug }}
                    className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-foreground transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground after:absolute after:inset-0 after:content-['']"
                  >
                    {p.caseStudy ? "Case study" : "View project"} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CTA */}
      <section className="mt-12 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <Rocket className="mx-auto h-7 w-7" />
        <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Want a website like these?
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
