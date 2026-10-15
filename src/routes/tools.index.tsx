import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { cmsFromMatches, useCms } from "@/lib/cms/context";
import { ToolArtwork } from "@/components/tools/ToolArtwork";
import {
  breadcrumbLd,
  itemListLd,
  jsonLdScript,
  ogImageUrl,
  ogImageMeta,
  SITE_URL,
} from "@/lib/seo/jsonld";

export const Route = createFileRoute("/tools/")({
  head: ({ matches }) => ({
    meta: [
      { title: "Free Online Tools — NexNish" },
      {
        name: "description",
        content:
          "Free, fast, privacy-friendly online tools — PDF editor, invoice generator, background remover, image compressor, QR code generator and more.",
      },
      { property: "og:title", content: "Free Online Tools — NexNish" },
      {
        property: "og:description",
        content: "A growing collection of free tools — no signup, no tracking.",
      },
      { property: "og:url", content: `${SITE_URL}/tools` },
      ...ogImageMeta(
        ogImageUrl({
          title: "Free Online Tools",
          subtitle: "Fast, private, no signup. Built for creators & businesses.",
          tag: "Tools",
        }),
      ),
    ],

    links: [{ rel: "canonical", href: `${SITE_URL}/tools` }],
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
          cmsFromMatches(matches).tools.map((t) => `/tools/${t.slug}`),
        ),
      ),
    ],
  }),
  component: ToolsIndex,
});

function ToolsIndex() {
  const { tools: TOOLS } = useCms();
  const [search, setSearch] = useState("");

  const filteredTools = TOOLS.filter(
    (tool) =>
      tool.title.toLowerCase().includes(search.toLowerCase()) ||
      tool.description.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-block text-xs font-semibold uppercase tracking-widest text-primary">
              Browser Utilities
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              100% Local · Zero Tracking
            </span>
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Free Online Tools
          </h1>
          <p className="mt-3 text-muted-foreground">
            Hand-built, fast and private. Everything runs in your browser via WebAssembly & Web
            Workers — your files never leave your device.
          </p>
        </div>

        {/* Live Search Filter */}
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search all ${TOOLS.length} tools...`}
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary shadow-soft"
          />
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTools.map((tool) => (
          <Link
            key={tool.slug}
            to={tool.to}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-elevated"
          >
            {/* Top Visual Stage - Seamless bleed without nested box */}
            <ToolArtwork slug={tool.slug} />

            {/* Card Content Body */}
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <tool.icon className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-base font-bold text-foreground group-hover:text-primary transition-colors truncate">
                    {tool.title}
                  </h2>
                </div>
                <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[10px] font-medium text-muted-foreground group-hover:text-primary transition-colors">
                  Free
                </span>
              </div>

              <p className="mt-2.5 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {tool.description}
              </p>

              <div className="mt-auto pt-4 flex items-center justify-between border-t border-border/40 text-xs">
                <span className="text-[11px] text-muted-foreground/75">In-Browser · Private</span>
                <span className="font-semibold text-primary inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  Open Tool →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
