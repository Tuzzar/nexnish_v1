import { Link } from "@tanstack/react-router";
import { ChevronRight, Home } from "lucide-react";

export type Crumb = { name: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
    >
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <span key={i} className="inline-flex items-center gap-1">
            {i === 0 && <Home className="h-3 w-3" aria-hidden="true" />}
            {c.to && !last ? (
              <Link to={c.to} className="hover:text-primary">
                {c.name}
              </Link>
            ) : (
              <span className={last ? "text-foreground font-medium" : ""}>{c.name}</span>
            )}
            {!last && <ChevronRight className="h-3 w-3 opacity-50" aria-hidden="true" />}
          </span>
        );
      })}
    </nav>
  );
}
