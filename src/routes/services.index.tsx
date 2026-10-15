import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useCms } from "@/lib/cms/context";
import { SERVICE_CATEGORY_OPTIONS } from "@/lib/cms/collections/services";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { Briefcase, Check, Clock, BadgeCheck, ShieldCheck } from "lucide-react";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Web Design & Development Services in Bangladesh | NexNish" },
      {
        name: "description",
        content:
          "Professional web development, design, SEO and maintenance services from NexNish — built to grow your business.",
      },
      { property: "og:title", content: "Services — NexNish" },
      {
        property: "og:description",
        content: "Web development, e-commerce, SEO, landing pages and maintenance — done right.",
      },
      { property: "og:url", content: `${SITE_URL}/services` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Web Services",
          subtitle: "Web dev, e-commerce, SEO & landing pages — done right.",
          tag: "Services",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: `${SITE_URL}/services` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ]),
      ),
    ],
  }),
  component: ServicesPage,
});

type Filter = string;

function ServicesPage() {
  const { services } = useCms();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const used = new Set(services.map((s) => s.category));
    const ordered = [
      ...SERVICE_CATEGORY_OPTIONS.filter((c) => used.has(c)),
      ...[...used].filter((c) => !SERVICE_CATEGORY_OPTIONS.includes(c)),
    ];
    return [{ key: "All", label: "All" }, ...ordered.map((c) => ({ key: c, label: c }))];
  }, [services]);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const matchesCat = filter === "All" || s.category === filter;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [filter, query, services]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      {/* Hero */}
      <header className="mx-auto max-w-3xl text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
          <Briefcase className="h-3.5 w-3.5" /> Services
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Services that <span className="gradient-text">grow your business</span>
        </h1>
        <p className="mt-4 text-muted-foreground">
          From a single landing page to a full e-commerce platform — we ship fast, beautiful and
          reliable work.
        </p>
      </header>

      {/* Perks */}
      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Clock, label: "On-time delivery" },
          { icon: ShieldCheck, label: "Pay only for delivered work" },
          { icon: BadgeCheck, label: "Crafted by NexNish" },
        ].map((p) => (
          <div
            key={p.label}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground"
          >
            <p.icon className="h-4 w-4 text-primary" />
            {p.label}
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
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
          placeholder="Search services…"
          className="w-full rounded-full border border-border bg-card px-4 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary sm:w-72"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-border bg-card/40 py-20 text-center text-muted-foreground">
          No services match your search.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <article
              key={s.slug}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
            >
              {s.badge && (
                <span className="absolute right-4 top-4 z-10 rounded-full bg-[image:var(--gradient-sunset)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  {s.badge}
                </span>
              )}
              <div
                className={`mb-5 grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-br ${s.color}`}
              >
                <CmsIcon name={s.icon} className="h-7 w-7 text-foreground/80" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {s.category}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold">{s.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>

              <ul className="mt-4 space-y-2">
                {s.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                <div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xs text-muted-foreground">from</span>
                    <span className="gradient-text font-display text-xl font-bold">
                      ৳ {s.startingPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {s.duration}
                  </div>
                </div>
                <Link
                  to="/services/$slug"
                  params={{ slug: s.slug }}
                  className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-foreground transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground after:absolute after:inset-0 after:content-['']"
                >
                  View service →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Process */}
      <section className="mt-20">
        <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">How we work</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {[
            {
              step: "01",
              title: "Discover",
              desc: "We listen, ask questions, and scope the project together.",
            },
            {
              step: "02",
              title: "Design",
              desc: "Clean mockups and a clear plan before a line of code.",
            },
            {
              step: "03",
              title: "Build",
              desc: "Fast iterations with previews every step of the way.",
            },
            { step: "04", title: "Launch", desc: "Ship, monitor, and support after going live." },
          ].map((p) => (
            <div key={p.step} className="rounded-2xl border border-border bg-card p-5">
              <div className="gradient-text font-display text-2xl font-bold">{p.step}</div>
              <h3 className="mt-2 font-display font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mt-20 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">Got a project in mind?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          Tell us about your goals and we'll send back a clear plan, timeline and quote within 24
          hours.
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
