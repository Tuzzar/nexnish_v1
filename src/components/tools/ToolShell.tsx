import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export function ToolShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <Link
        to="/tools"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> All tools
      </Link>
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      <div className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8">{children}</div>

      {/* AdSense placeholder */}
      <div
        aria-hidden
        className="mt-10 flex h-24 items-center justify-center rounded-xl border border-dashed border-border text-xs uppercase tracking-widest text-muted-foreground"
      >
        Ad slot
      </div>
    </section>
  );
}
