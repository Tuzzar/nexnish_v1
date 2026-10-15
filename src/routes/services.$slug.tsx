import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cmsFromSnapshot, useCms, useContact } from "@/lib/cms/context";
import { cmsQueryOptions } from "@/lib/cms/query";
import { CmsIcon } from "@/components/cms/CmsIcon";
import { PORTFOLIO } from "@/lib/portfolio";
import {
  breadcrumbLd,
  faqLd,
  jsonLdScript,
  ogImageMeta,
  ogImageUrl,
  serviceLd,
  SITE_URL,
} from "@/lib/seo/jsonld";
import { metaDescription } from "@/lib/seo/meta";

export const Route = createFileRoute("/services/$slug")({
  loader: async ({ params, context }) => {
    const { services } = cmsFromSnapshot(
      await context.queryClient.ensureQueryData(cmsQueryOptions),
    );
    const service = services.find((x) => x.slug === params.slug);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.service;
    if (!s) return {};
    const url = `${SITE_URL}/services/${s.slug}`;
    return {
      meta: [
        { title: `${s.title} Services in Bangladesh — NexNish` },
        { name: "description", content: metaDescription(`${s.description} ${s.overview}`) },
        { property: "og:title", content: `${s.title} — NexNish` },
        { property: "og:description", content: s.description },
        { property: "og:url", content: url },
        ...ogImageMeta(
          ogImageUrl({
            title: s.title,
            subtitle: `From ৳ ${s.startingPrice.toLocaleString()} · ${s.duration}`,
            tag: "Services",
          }),
        ),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: s.title, path: `/services/${s.slug}` },
          ]),
        ),
        jsonLdScript(
          serviceLd({
            name: s.title,
            description: s.description,
            slug: s.slug,
            price: s.startingPrice,
            category: s.category,
          }),
        ),
        ...(s.faq.length ? [jsonLdScript(faqLd(s.faq))] : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Service not found</h1>
      <p className="mt-3 text-muted-foreground">The service you're looking for doesn't exist.</p>
      <Link
        to="/services"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to services
      </Link>
    </div>
  ),
  component: ServicePage,
});

const PROCESS = [
  {
    title: "Discover",
    desc: "A short call to understand your goals. You get a written quote with scope and timeline.",
  },
  {
    title: "Design",
    desc: "Clean mockups and a clear plan you approve before development starts.",
  },
  {
    title: "Build",
    desc: "Fast iterations with preview links so you see progress every step of the way.",
  },
  {
    title: "Launch & support",
    desc: "We go live, hand over everything, and fix any bugs free for 30 days.",
  },
];

function ServicePage() {
  const { whatsappLink } = useContact();
  const { services } = useCms();
  const { service: s } = Route.useLoaderData();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const quoteMessage = `Hi NexNish, I'm interested in your ${s.title} service. Can we discuss my project?`;
  const related = PORTFOLIO.filter((p) => s.relatedProjects.includes(p.slug));
  const caseStudies = (related.length > 0 ? related : PORTFOLIO).slice(0, 3);
  const otherServices = services.filter((x) => x.slug !== s.slug).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link to="/services" className="hover:text-foreground">
          Services
        </Link>
        <span>/</span>
        <span className="truncate text-foreground">{s.title}</span>
      </nav>

      {/* Hero */}
      <header className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <div>
          <div
            className={`grid h-14 w-14 place-items-center rounded-xl bg-gradient-to-br ${s.color}`}
          >
            <CmsIcon name={s.icon} className="h-7 w-7 text-foreground/80" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-primary">
            {s.category}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {s.title}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">{s.description}</p>
          {s.overview && (
            <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
              {s.overview}
            </p>
          )}
        </div>

        <aside className="rounded-3xl border border-border bg-card p-6 shadow-card lg:sticky lg:top-24">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Starting from</p>
          <p className="gradient-text mt-1 font-display text-4xl font-bold">
            ৳ {s.startingPrice.toLocaleString()}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" /> {s.duration}
          </p>
          <a
            href={whatsappLink(quoteMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle className="h-4 w-4" /> Get a free quote
          </a>
          <Link
            to="/contact"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold transition-colors hover:border-primary/40"
          >
            Send project details
          </Link>
          <ul className="mt-6 space-y-2 border-t border-border pt-5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" /> Written quote within 24 hours
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-primary" /> 50% upfront, 50% on delivery
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <Link to="/refund-policy" className="hover:text-foreground hover:underline">
                Pay only for delivered work
              </Link>
            </li>
          </ul>
        </aside>
      </header>

      {/* Deliverables + ideal for */}
      {(s.deliverables.length > 0 || s.idealFor.length > 0) && (
        <div className="mt-16 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {s.deliverables.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold">What you get</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {s.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {d}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {s.idealFor.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
                <Users className="h-5 w-5 text-primary" /> Ideal for
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                {s.idealFor.map((x) => (
                  <li key={x} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Process */}
      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">How it works</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((p, i) => (
            <div key={p.title} className="rounded-2xl border border-border bg-card p-5">
              <div className="gradient-text font-display text-2xl font-bold">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="mt-2 font-display font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Case studies */}
      {caseStudies.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">
              {related.length > 0 ? "Related work" : "Recent work"}
            </h2>
            <Link to="/portfolio" className="text-sm font-semibold text-primary hover:underline">
              View portfolio →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {caseStudies.map((c) => (
              <Link
                key={c.slug}
                to="/portfolio/$slug"
                params={{ slug: c.slug }}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
              >
                <img
                  src={c.image}
                  alt={`${c.title} website`}
                  loading="lazy"
                  className="h-40 w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {c.category}
                  </p>
                  <h3 className="mt-1 font-display font-semibold">{c.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{c.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {s.faq.length > 0 && (
        <section className="mt-16 max-w-3xl">
          <h2 className="font-display text-2xl font-bold">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card">
            {s.faq.map((f, i) => (
              <div key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold"
                >
                  {f.q}
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`}
                  />
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-sm text-muted-foreground">{f.a}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Other services */}
      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">Other services</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {otherServices.map((o) => (
            <Link
              key={o.slug}
              to="/services/$slug"
              params={{ slug: o.slug }}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${o.color}`}
                >
                  <CmsIcon name={o.icon} className="h-5 w-5 text-foreground/80" />
                </div>
                <span className="text-sm font-semibold">{o.title}</span>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
