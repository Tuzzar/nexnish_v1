import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpCircle, Search, MessageCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { cmsFromMatches, useCms } from "@/lib/cms/context";
import { groupFaqs } from "@/lib/cms/collections/faqs";
import {
  breadcrumbLd,
  faqLd,
  jsonLdScript,
  ogImageMeta,
  ogImageUrl,
  SITE_URL,
} from "@/lib/seo/jsonld";

export const Route = createFileRoute("/faq")({
  head: ({ matches }) => ({
    meta: [
      { title: "FAQ — Frequently Asked Questions | NexNish" },
      {
        name: "description",
        content:
          "Answers to common questions about NexNish services, products, tools, pricing, payments, and support.",
      },
      { property: "og:title", content: "FAQ — NexNish" },
      {
        property: "og:description",
        content: "Common questions about our services, products, tools and support.",
      },
      { property: "og:url", content: `${SITE_URL}/faq` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Frequently asked questions",
          subtitle: "Everything you need to know about NexNish.",
          tag: "FAQ",
        }),
      ),
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/faq` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "FAQ", path: "/faq" },
        ]),
      ),
      jsonLdScript(faqLd(groupFaqs(cmsFromMatches(matches).faqs, "faq").flatMap((g) => g.items))),
    ],
  }),
  component: FaqPage,
});

function FaqPage() {
  const { faqs } = useCms();
  const FAQ_GROUPS = useMemo(() => groupFaqs(faqs, "faq"), [faqs]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((it) => {
        const matchesCat = active === "All" || g.category === active;
        const matchesQ = !q || it.q.toLowerCase().includes(q) || it.a.toLowerCase().includes(q);
        return matchesCat && matchesQ;
      }),
    })).filter((g) => g.items.length > 0);
  }, [query, active, FAQ_GROUPS]);

  const categories = ["All", ...FAQ_GROUPS.map((g) => g.category)];
  const totalMatches = filtered.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      {/* Hero */}
      <header className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
          <HelpCircle className="h-3.5 w-3.5 text-primary" /> Help center
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Frequently asked <span className="gradient-text">questions</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Quick answers about our services, products, tools, and how we work. Can't find what you're
          looking for? Just message us.
        </p>

        {/* Search */}
        <div className="relative mx-auto mt-8 max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAQs…"
            className="h-12 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm outline-none transition-colors focus:border-primary/60"
            aria-label="Search FAQs"
          />
        </div>

        {/* Categories */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                active === c
                  ? "border-transparent bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      {/* Results */}
      <div className="mt-12 space-y-10">
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No matches for <span className="text-foreground">"{query}"</span>.
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Ask us directly →
            </Link>
          </div>
        )}

        {filtered.map((group) => (
          <section key={group.category}>
            <div className="mb-4 flex items-center gap-3">
              <h2 className="font-display text-lg font-bold sm:text-xl">{group.category}</h2>
              <span className="text-xs text-muted-foreground">
                {group.items.length} {group.items.length === 1 ? "answer" : "answers"}
              </span>
            </div>
            <div className="divide-y divide-border rounded-2xl border border-border bg-card">
              {group.items.map((it) => (
                <details key={it.q} className="group px-5 py-4 open:bg-accent/30">
                  <summary className="flex cursor-pointer items-start justify-between gap-4 text-sm font-semibold">
                    <span className="flex items-start gap-2">
                      <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {it.q}
                    </span>
                    <span className="shrink-0 text-muted-foreground transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 pl-6 text-sm leading-relaxed text-muted-foreground">{it.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}

        {query && filtered.length > 0 && (
          <p className="text-center text-xs text-muted-foreground">
            {totalMatches} result{totalMatches === 1 ? "" : "s"} for "{query}"
          </p>
        )}
      </div>

      {/* CTA */}
      <section className="mt-16 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <MessageCircle className="mx-auto h-8 w-8 opacity-90" />
        <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">Still have questions?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          Send us a message and we'll get back within one business day.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
        >
          Contact us →
        </Link>
      </section>
    </div>
  );
}
