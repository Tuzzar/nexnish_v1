import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, ShieldCheck } from "lucide-react";
import { useCms } from "@/lib/cms/context";
import { findTool } from "@/lib/cms/collections/tools";

/** How-to, features, FAQ and related tools — rendered below every tool page. */
export function ToolGuide({ slug }: { slug: string }) {
  const { tools: TOOLS } = useCms();
  const tool = findTool(TOOLS, slug);
  const [open, setOpen] = useState<number | null>(0);
  if (!tool) return null;
  const content = tool;

  // Show the next few tools in the list (wrapping around) so every page links to different ones.
  const idx = TOOLS.findIndex((t) => t.slug === slug);
  const others = TOOLS.filter((t) => t.slug !== slug);
  const related = [0, 1, 2, 3]
    .map((n) => others[(Math.max(idx, 0) + n) % Math.max(others.length, 1)])
    .filter((t, i, arr) => t && arr.indexOf(t) === i);

  return (
    <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="grid gap-6 md:grid-cols-2">
        {content.howTo.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold">How to use the {tool.title}</h2>
            <ol className="mt-4 space-y-3">
              {content.howTo.map((step, i) => (
                <li key={`${i}-${step}`} className="flex gap-3 text-sm">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-sunset)] text-[11px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-xl font-semibold">Features</h2>
          <ul className="mt-4 grid gap-2.5">
            {content.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {f}
              </li>
            ))}
          </ul>
          <p className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4 shrink-0" /> Free, no signup — your files stay on your
            device.
          </p>
        </div>
      </div>

      {content.faq.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-xl font-semibold">Frequently asked questions</h2>
          <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
            {content.faq.map((f, i) => (
              <div key={f.q}>
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold"
                >
                  {f.q}
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`}
                  />
                </button>
                {open === i && <p className="px-5 pb-4 text-sm text-muted-foreground">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-xl font-semibold">More free tools</h2>
          <Link to="/tools" className="text-sm font-semibold text-primary hover:underline">
            All tools →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {related.map((t) => (
            <Link
              key={t.slug}
              to={t.to}
              className="group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent">
                <t.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t.title}</p>
                <p className="truncate text-xs text-muted-foreground">{t.description}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
