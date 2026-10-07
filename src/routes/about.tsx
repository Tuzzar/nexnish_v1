import { createFileRoute, Link } from "@tanstack/react-router";
import { Target, Heart, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { TOOLS } from "@/lib/tools";
import { SERVICES } from "@/lib/services";
import { PRODUCTS } from "@/lib/products";
import { breadcrumbLd, jsonLdScript, ogImageUrl, ogImageMeta, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — NexNish" },
      { name: "description", content: "We're a small, focused studio building digital products, web experiences, and useful tools." },
      { property: "og:title", content: "About — NexNish" },
      { property: "og:description", content: "Meet the team behind NexNish." },
      { property: "og:url", content: `${SITE_URL}/about` },
      ...ogImageMeta(ogImageUrl({ title: "About NexNish", subtitle: "A small studio shipping digital products, services & tools.", tag: "About" })),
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
  const { t } = useI18n();
  return (
    <>
      <section className="relative overflow-hidden bg-hero-glow">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8 lg:py-32">
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">About us</span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            {t("about.title")}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{t("about.lead")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: Target, title: "Our mission", body: "Make great digital tools and templates affordable for everyone." },
            { icon: Heart, title: "What we value", body: "Craft, honesty, and helping people ship the thing they've been dreaming about." },
            { icon: Rocket, title: "How we work", body: "Small team, fast iteration, transparent pricing. No fluff, no upsells." },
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
            <h2 className="font-display text-3xl font-bold tracking-tight">A studio, not a factory.</h2>
            <p className="mt-4 text-muted-foreground">
              NexNish started with one goal: build the kind of digital products and services we ourselves wished
              existed — beautifully designed, honestly priced, and genuinely useful. Whether you need a custom
              website, a downloadable template, or a free tool to get unstuck, we've got you.
            </p>
            <Button asChild className="mt-6 bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-glow hover:opacity-90">
              <Link to="/contact">{t("cta.contactUs")}</Link>
            </Button>
          </div>
          <dl className="grid grid-cols-2 gap-6">
            {[
              [String(TOOLS.length), "Free browser tools"],
              [String(SERVICES.length), "Core services"],
              [String(PRODUCTS.length), "Digital products"],
              ["100%", "Code & design ownership"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-2xl border border-border bg-card p-6">
                <dt className="gradient-text font-display text-4xl font-bold">{n}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
