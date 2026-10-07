import { Link } from "@tanstack/react-router";
import { Calendar, Clock } from "lucide-react";
import type { PublicPost } from "@/lib/blog-posts.functions";
import { formatReadTime } from "@/lib/blog";
import { getBlogCover } from "@/lib/blog-covers";

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function RelatedPosts({ posts }: { posts: PublicPost[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="mt-16">
      <h2 className="font-display text-2xl font-bold tracking-tight">Related articles</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => {
          return (
            <Link
              key={p.slug}
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
            >
              <div className="relative h-36 w-full overflow-hidden bg-muted/30">
                <img
                  src={getBlogCover(p.slug)}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-60" />
                <span className="absolute left-3 top-3 rounded-full bg-background/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur border border-border/50">
                  {p.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-base font-semibold leading-snug transition-colors group-hover:text-primary">
                  {p.title}
                </h3>
                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" /> {formatDate(p.published_at)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3" /> {formatReadTime(p.read_time)}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
