import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { PublicPost } from "@/lib/blog-posts.functions";

type Props = { prev?: PublicPost | null; next?: PublicPost | null };

export function PrevNextNav({ prev, next }: Props) {
  if (!prev && !next) return null;
  return (
    <nav
      aria-label="Post navigation"
      className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          to="/blog/$slug"
          params={{ slug: prev.slug }}
          className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Previous
          </span>
          <span className="mt-2 font-display text-base font-semibold leading-snug transition-colors group-hover:text-primary">
            {prev.title}
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link
          to="/blog/$slug"
          params={{ slug: next.slug }}
          className="group flex flex-col rounded-2xl border border-border bg-card p-5 text-right transition-all hover:-translate-y-0.5 hover:border-primary/40 sm:items-end"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Next <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="mt-2 font-display text-base font-semibold leading-snug transition-colors group-hover:text-primary">
            {next.title}
          </span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
