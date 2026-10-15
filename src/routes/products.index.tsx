import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { cmsFromMatches, useCms } from "@/lib/cms/context";
import { PRODUCT_CATEGORY_OPTIONS, productImage } from "@/lib/cms/collections/products";
import { ShoppingBag, BadgeCheck, ShieldCheck, Download } from "lucide-react";
import {
  absoluteUrl,
  breadcrumbLd,
  productLd,
  jsonLdScript,
  ogImageUrl,
  ogImageMeta,
  SITE_URL,
} from "@/lib/seo/jsonld";

export const Route = createFileRoute("/products/")({
  head: ({ matches }) => ({
    meta: [
      { title: "Digital Products — NexNish" },
      {
        name: "description",
        content:
          "Premium digital products from NexNish — templates, e-books, AI prompts and scripts to launch and grow your business.",
      },
      { property: "og:title", content: "Digital Products — NexNish" },
      {
        property: "og:description",
        content: "Templates, e-books, AI prompts and ready-made scripts — instant download.",
      },
      { property: "og:url", content: `${SITE_URL}/products` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Digital Products",
          subtitle: "Templates, e-books, AI prompts & scripts — instant download.",
          tag: "Products",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: `${SITE_URL}/products` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
        ]),
      ),
      ...cmsFromMatches(matches).products.map((p) =>
        jsonLdScript(
          productLd({
            name: p.title,
            description: p.description,
            slug: p.slug,
            image: absoluteUrl(productImage(p)),
            category: p.category,
            price: p.price,
            currency: "BDT",
          }),
        ),
      ),
    ],
  }),
  component: ProductsPage,
});

type Filter = string;

function ProductsPage() {
  const { products } = useCms();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");

  // Category chips: known categories first, then any custom ones, only if used.
  const categories = useMemo(() => {
    const used = new Set(products.map((p) => p.category));
    const ordered = [
      ...PRODUCT_CATEGORY_OPTIONS.filter((c) => used.has(c)),
      ...[...used].filter((c) => !PRODUCT_CATEGORY_OPTIONS.includes(c)),
    ];
    return [{ key: "All", label: "All" }, ...ordered.map((c) => ({ key: c, label: c }))];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCat = filter === "All" || p.category === filter;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [filter, query, products]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      {/* Hero */}
      <header className="mx-auto max-w-3xl text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
          <ShoppingBag className="h-3.5 w-3.5" /> Digital Products
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Build faster with <span className="gradient-text">ready-made assets</span>
        </h1>
        <p className="mt-4 text-muted-foreground">
          Hand-crafted templates, e-books, AI prompts and scripts — instant download, lifetime
          updates.
        </p>
      </header>

      {/* Perks */}
      <div className="mt-10 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Download, label: "Instant download" },
          { icon: ShieldCheck, label: "Lifetime updates" },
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
          placeholder="Search products…"
          className="w-full rounded-full border border-border bg-card px-4 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary sm:w-72"
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-border bg-card/40 py-20 text-center text-muted-foreground">
          No products match your search.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <article
              key={p.slug}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
            >
              <div className="relative mb-5 h-48 w-full overflow-hidden rounded-xl border border-border/70 bg-muted/20">
                <img
                  src={productImage(p)}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-40 pointer-events-none" />
                {p.badge && (
                  <span className="absolute right-3 top-3 z-10 rounded-full bg-[image:var(--gradient-sunset)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-sm">
                    {p.badge}
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {p.category}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold">{p.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <div className="flex items-baseline gap-2">
                  <span className="gradient-text font-display text-xl font-bold">
                    ৳ {p.price.toLocaleString()}
                  </span>
                  {p.oldPrice > p.price && (
                    <span className="text-xs text-muted-foreground line-through">
                      ৳ {p.oldPrice.toLocaleString()}
                    </span>
                  )}
                </div>
                <Link
                  to="/products/$slug"
                  params={{ slug: p.slug }}
                  className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-foreground transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground after:absolute after:inset-0 after:content-['']"
                >
                  View details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CTA */}
      <section className="mt-20 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">Need something custom?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          We build bespoke templates, scripts and AI workflows for teams. Tell us what you need.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
        >
          Talk to us →
        </Link>
      </section>
    </div>
  );
}
