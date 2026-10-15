import { createFileRoute, Link } from "@tanstack/react-router";
import { Target, Heart, Rocket, MapPin, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { TOOLS } from "@/lib/tools";
import { useCms } from "@/lib/cms/context";
import { PORTFOLIO } from "@/lib/portfolio";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About NexNish — Web Design & Development Studio in Dhaka" },
      {
        name: "description",
        content:
          "NexNish is a Dhaka-based web design and development studio founded by Ibrahim Kholilullah — building websites, digital products and free browser tools.",
      },
      { property: "og:title", content: "About — NexNish" },
      { property: "og:description", content: "Meet the team behind NexNish." },
      { property: "og:url", content: `${SITE_URL}/about` },
      ...ogImageMeta(
        ogImageUrl({
          title: "About NexNish",
          subtitle: "A small studio shipping digital products, services & tools.",
          tag: "About",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: `${SITE_URL}/about` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ]),
      ),
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { services } = useCms();
  const { t } = useI18n();
  return (
    <>
      <section className="relative overflow-hidden bg-hero-glow">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8 lg:py-32">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">
            About us
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            {t("about.title")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{t("about.lead")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Target,
              title: "Our mission",
              body: "Make great digital tools and templates affordable for everyone.",
            },
            {
              icon: Heart,
              title: "What we value",
              body: "Craft, honesty, and helping people ship the thing they've been dreaming about.",
            },
            {
              icon: Rocket,
              title: "How we work",
              body: "Small Dhaka-based team, fast iteration, transparent pricing. No fluff, no upsells.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-border bg-card p-7">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-[image:var(--gradient-sunset)] shadow-glow">
                <c.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-10 rounded-3xl border border-border bg-surface/40 p-10 lg:grid-cols-2 lg:p-14">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              A studio, not a factory.
            </h2>
            <p className="mt-4 text-muted-foreground">
              NexNish started with one goal: build the kind of digital products and services we
              ourselves wished existed — beautifully designed, honestly priced, and genuinely
              useful. Whether you need a custom website, a downloadable template, or a free tool to
              get unstuck, we've got you.
            </p>
            <Button
              asChild
              className="mt-6 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90"
            >
              <Link to="/contact">{t("cta.contactUs")}</Link>
            </Button>
          </div>
          <dl className="grid grid-cols-2 gap-6">
            {[
              ["6+", "Years building websites"],
              [String(PORTFOLIO.length), "Live client sites"],
              [String(TOOLS.length), "Free browser tools"],
              [String(services.length), "Core services"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-2xl border border-border bg-card p-6">
                <dt className="gradient-text font-display text-4xl font-bold">{n}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Founder */}
        <div className="mt-16 grid gap-8 rounded-3xl border border-border bg-card p-8 sm:p-10 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="grid h-24 w-24 place-items-center rounded-2xl bg-[image:var(--gradient-sunset)] font-display text-3xl font-bold text-primary-foreground shadow-glow">
            IK
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Founder</p>
            <h2 className="mt-1 font-display text-2xl font-bold">Ibrahim Kholilullah</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" /> Web designer & developer · Dhaka, Bangladesh
            </p>
            <p className="mt-4 max-w-3xl text-muted-foreground">
              Ibrahim has spent 6+ years helping businesses grow online with modern, fast and
              user-friendly websites — from e-commerce stores and institutes to artist studios and
              personal brands. NexNish is where those projects, digital products and free tools come
              together under one roof, with the same standards and more hands on deck.
            </p>
            <a
              href="https://ibrahimkholilullah.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Personal portfolio <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Recent work */}
        <div className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold tracking-tight">Recent work</h2>
            <Link to="/portfolio" className="text-sm font-semibold text-primary hover:underline">
              View all projects →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PORTFOLIO.slice(0, 3).map((p) => (
              <Link
                key={p.slug}
                to="/portfolio/$slug"
                params={{ slug: p.slug }}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
              >
                <img
                  src={p.image}
                  alt={`${p.title} website`}
                  loading="lazy"
                  className="h-44 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {p.category}
                  </p>
                  <h3 className="mt-1 font-display font-semibold">{p.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
