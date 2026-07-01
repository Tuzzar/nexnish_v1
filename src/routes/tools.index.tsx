import { createFileRoute, Link } from "@tanstack/react-router";
import { TOOLS } from "@/lib/tools";
import { breadcrumbLd, itemListLd, jsonLdScript, ogImageUrl, ogImageMeta } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/tools/")({
  head: () => ({
    meta: [
      { title: "Free Online Tools — NexNish" },
      {
        name: "description",
        content:
          "Free, fast, privacy-friendly online tools — password generator, QR code, word counter, color palette, image compressor and more.",
      },
      { property: "og:title", content: "Free Online Tools — NexNish" },
      {
        property: "og:description",
        content: "A growing collection of free tools — no signup, no tracking.",
      },
      { property: "og:url", content: "https://nexnish.lovable.app/tools" },
      ...ogImageMeta(ogImageUrl({ title: "Free Online Tools", subtitle: "Fast, private, no signup. Built for creators & businesses.", tag: "Tools" })),
    ],

    links: [{ rel: "canonical", href: "https://nexnish.lovable.app/tools" }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
        ]),
      ),
      jsonLdScript(
        itemListLd(
          "NexNish Free Tools",
          TOOLS.map((t) => `/tools/${t.slug}`),
        ),
      ),
    ],
  }),
  component: ToolsIndex,
});

function ToolsIndex() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
      <div className="max-w-2xl">
        <span className="mb-3 inline-block text-xs font-semibold uppercase tracking-widest text-primary">
          Tools
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Free online tools</h1>
        <p className="mt-4 text-muted-foreground">
          Hand-built, fast and private. Everything runs in your browser — your data never leaves your device.
        </p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link
            key={tool.slug}
            to={tool.to}
            className="group flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-elevated"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-[image:var(--gradient-sunset)] group-hover:text-primary-foreground">
              <tool.icon className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-semibold">{tool.title}</h2>
            <p className="text-sm text-muted-foreground">{tool.description}</p>
            <span className="mt-auto text-sm font-semibold text-primary">Open tool →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
