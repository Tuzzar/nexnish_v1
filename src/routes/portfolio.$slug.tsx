import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Layers,
  Quote,
  FileText,
  Rocket,
  Target,
  TrendingUp,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { PORTFOLIO, type PortfolioItem } from "@/lib/portfolio";
import {
  breadcrumbLd,
  jsonLdScript,
  ogImageMeta,
  ogImageUrl,
} from "@/lib/seo/jsonld";

export const Route = createFileRoute("/portfolio/$slug")({
  loader: ({ params }) => {
    const project = PORTFOLIO.find((p) => p.slug === params.slug);
    if (!project) throw notFound();
    return { project };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.project;
    if (!p) return {};
    const url = `https://nexnish.lovable.app/portfolio/${p.slug}`;
    return {
      meta: [
        { title: `${p.title} — Case Study | NexNish` },
        { name: "description", content: p.description },
        { property: "og:title", content: `${p.title} — Case Study` },
        { property: "og:description", content: p.description },
        { property: "og:url", content: url },
        ...ogImageMeta(
          ogImageUrl({ title: p.title, subtitle: p.client, tag: p.category }),
        ),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Portfolio", path: "/portfolio" },
            { name: p.title, path: `/portfolio/${p.slug}` },
          ]),
        ),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Project not found</h1>
      <p className="mt-3 text-muted-foreground">
        The case study you're looking for doesn't exist.
      </p>
      <Link
        to="/portfolio"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to portfolio
      </Link>
    </div>
  ),
  errorComponent: ({ error, reset }) => (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
      <button
        onClick={reset}
        className="mt-6 rounded-full border border-border px-5 py-2 text-sm"
      >
        Try again
      </button>
    </div>
  ),
  component: CaseStudyPage,
});

function CaseStudyPage() {
  const { project: p } = Route.useLoaderData() as { project: PortfolioItem };
  const cs = p.caseStudy;

  const idx = PORTFOLIO.findIndex((x) => x.slug === p.slug);
  const prev = idx > 0 ? PORTFOLIO[idx - 1] : PORTFOLIO[PORTFOLIO.length - 1];
  const next = idx < PORTFOLIO.length - 1 ? PORTFOLIO[idx + 1] : PORTFOLIO[0];

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link to="/portfolio" className="hover:text-foreground">Portfolio</Link>
        <span>/</span>
        <span className="text-foreground">{p.title}</span>
      </nav>

      {/* Header */}
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-primary">
            {p.category}
          </span>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-[11px] text-muted-foreground">
            {p.year}
          </span>
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
          {p.title}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground sm:text-base">
          For <span className="font-semibold text-foreground">{p.client}</span> · {p.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {p.liveUrl && p.liveUrl !== "#" && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-sunset)] px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-elevated hover:-translate-y-0.5"
            >
              Visit live site <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold hover:border-primary/40"
          >
            Start a similar project →
          </Link>
        </div>
      </header>

      {/* Cover */}
      <div
        className={`relative mt-10 h-56 overflow-hidden rounded-3xl border border-border bg-gradient-to-br sm:h-80 ${p.gradient}`}
      >
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display text-6xl font-bold text-foreground/25 sm:text-8xl">
            {p.client
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
        </div>
      </div>

      {/* Meta strip */}
      {cs && (
        <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card/60 p-5 sm:grid-cols-3">
          <MetaItem icon={Calendar} label="Timeline" value={cs.timeline} />
          <MetaItem icon={UserCheck} label="Our role" value={cs.role} />
          <MetaItem icon={Layers} label="Stack" value={cs.stack.join(" · ")} />
        </div>
      )}

      {!cs ? (
        <section className="mt-12 rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
          <FileText className="mx-auto h-6 w-6 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            Detailed case study coming soon. Want to hear more about this project?
          </p>
          <Link
            to="/contact"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          >
            Ask us →
          </Link>
        </section>
      ) : (
        <>
          {/* Overview */}
          <Section title="Overview" icon={FileText}>
            <p className="text-muted-foreground">{cs.overview}</p>
          </Section>

          {/* Challenge */}
          <Section title="The challenge" icon={Target}>
            <p className="text-muted-foreground">{cs.challenge}</p>
          </Section>

          {/* Approach */}
          <Section title="Our approach" icon={Layers}>
            <ul className="space-y-3">
              {cs.approach.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-sunset)] text-[11px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-sm text-foreground/90">{step}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* Results */}
          <Section title="Results" icon={TrendingUp}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {cs.results.map((r) => (
                <div
                  key={r.label}
                  className="rounded-2xl border border-border bg-card p-4 text-center"
                >
                  <div className="gradient-text font-display text-2xl font-bold">{r.value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{r.label}</div>
                </div>
              ))}
            </div>
          </Section>

          {/* Gallery */}
          {cs.gallery && cs.gallery.length > 0 && (
            <Section title="Inside the project" icon={Layers}>
              <div className="grid gap-4 sm:grid-cols-3">
                {cs.gallery.map((g) => (
                  <div key={g.title} className="overflow-hidden rounded-2xl border border-border bg-card">
                    <div className={`h-32 bg-gradient-to-br ${p.gradient}`} />
                    <div className="p-4">
                      <h4 className="text-sm font-semibold">{g.title}</h4>
                      <p className="mt-1 text-xs text-muted-foreground">{g.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Tech stack chips */}
          <Section title="Tech stack" icon={Layers}>
            <div className="flex flex-wrap gap-2">
              {cs.stack.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  <CheckCircle2 className="h-3 w-3 text-primary" /> {s}
                </span>
              ))}
            </div>
          </Section>

          {/* Testimonial */}
          {cs.testimonial && (
            <section className="mt-12 rounded-3xl border border-border bg-card/60 p-6 sm:p-10">
              <Quote className="h-7 w-7 text-primary" />
              <p className="mt-3 font-display text-lg leading-relaxed sm:text-xl">
                "{cs.testimonial.quote}"
              </p>
              <div className="mt-5 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-[image:var(--gradient-sunset)] font-bold text-primary-foreground">
                  {cs.testimonial.author[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold">{cs.testimonial.author}</div>
                  <div className="text-xs text-muted-foreground">{cs.testimonial.role}</div>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* Prev / Next */}
      <nav className="mt-14 grid gap-3 sm:grid-cols-2">
        <Link
          to="/portfolio/$slug"
          params={{ slug: prev.slug }}
          className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-primary/40"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1" />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Previous
            </div>
            <div className="truncate text-sm font-semibold">{prev.title}</div>
          </div>
        </Link>
        <Link
          to="/portfolio/$slug"
          params={{ slug: next.slug }}
          className="group flex items-center justify-end gap-3 rounded-2xl border border-border bg-card p-4 text-right transition-all hover:border-primary/40"
        >
          <div className="min-w-0">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Next
            </div>
            <div className="truncate text-sm font-semibold">{next.title}</div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
        </Link>
      </nav>

      {/* CTA */}
      <section className="mt-10 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <Rocket className="mx-auto h-7 w-7" />
        <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Building something similar?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          Tell us about your project — we'll come back with a plan within 24 hours.
        </p>
        <Link
          to="/contact"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-elevated hover:-translate-y-0.5"
        >
          Start a project →
        </Link>
      </section>
    </article>
  );
}

function MetaItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[image:var(--gradient-sunset)] text-primary-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </div>
        <div className="text-sm font-medium text-foreground">{value}</div>
      </div>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <h2 className="font-display text-xl font-bold sm:text-2xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}
