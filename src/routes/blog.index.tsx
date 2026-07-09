import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { listPublishedPosts, type PublicPost } from "@/lib/blog-posts.functions";
import { getBlogIcon } from "@/lib/blog-icons";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Mail,
  PenLine,
  Rss,
  Search,
  User,
  Cpu,
  TrendingUp,
  Megaphone,
  Bot,
  GraduationCap,
  Star,
} from "lucide-react";
import { breadcrumbLd, articleLd, jsonLdScript, ogImageUrl, ogImageMeta } from "@/lib/seo/jsonld";

const BLOG_CATEGORIES = [
  { key: "All", label: "All", icon: Star },
  { key: "Tech", label: "Tech", icon: Cpu },
  { key: "Business", label: "Business", icon: TrendingUp },
  { key: "Marketing", label: "Marketing", icon: Megaphone },
  { key: "AI", label: "AI", icon: Bot },
  { key: "Tutorials", label: "Tutorials", icon: GraduationCap },
  { key: "Reviews", label: "Reviews", icon: Star },
] as const;

function formatBlogDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const Route = createFileRoute("/blog/")({
  loader: async (): Promise<PublicPost[]> => {
    try {
      return await listPublishedPosts();
    } catch {
      return [];
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "Blog — NexNish" },
      {
        name: "description",
        content:
          "Insights on tech, business, marketing and AI from the NexNish team — tutorials, reviews and field notes.",
      },
      { property: "og:title", content: "Blog — NexNish" },
      {
        property: "og:description",
        content: "Tech, business, marketing and AI — written by builders, for builders.",
      },
      { property: "og:url", content: "https://nexnish.lovable.app/blog" },
      ...ogImageMeta(
        ogImageUrl({
          title: "NexNish Blog",
          subtitle: "Tech, business, marketing & AI — by builders, for builders.",
          tag: "Blog",
        }),
      ),
    ],
    links: [{ rel: "canonical", href: "https://nexnish.lovable.app/blog" }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ]),
      ),
      ...(loaderData ?? []).map((p) =>
        jsonLdScript(
          articleLd({
            title: p.title,
            description: p.excerpt,
            slug: p.slug,
            author: p.author,
            datePublished: p.published_at ?? new Date().toISOString(),
          }),
        ),
      ),
    ],
  }),
  errorComponent: () => (
    <div className="mx-auto max-w-md px-4 py-24 text-center text-muted-foreground">
      Couldn't load posts. Please refresh.
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-24 text-center text-muted-foreground">
      No posts yet.
    </div>
  ),
  component: BlogPage,
});

function BlogPage() {
  const posts = Route.useLoaderData() as PublicPost[];
  const [filter, setFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const featured = posts.find((p) => p.featured) ?? posts[0];

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const matchesCat = filter === "All" || p.category === filter;
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [filter, query, posts]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <header className="mx-auto max-w-3xl text-center">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
          <PenLine className="h-3.5 w-3.5" /> NexNish Blog
        </span>
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Field notes from <span className="gradient-text">builders & creators</span>
        </h1>
        <p className="mt-4 text-muted-foreground">
          Tutorials, deep-dives and honest reviews on tech, business, marketing and AI — written by
          the NexNish team.
        </p>
        <div className="mt-5 flex justify-center">
          <a
            href="/rss.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            <Rss className="h-3.5 w-3.5" /> Subscribe via RSS
          </a>
        </div>
      </header>

      {featured && (
        <PostFeatured post={featured} />
      )}

      <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {BLOG_CATEGORIES.map((c) => {
            const active = filter === c.key;
            return (
              <button
                key={c.key}
                onClick={() => setFilter(c.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "border-primary bg-[image:var(--gradient-sunset)] text-primary-foreground shadow-elevated"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <c.icon className="h-3.5 w-3.5" />
                {c.label}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles…"
            className="w-full rounded-full border border-border bg-card pl-9 pr-4 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 rounded-2xl border border-dashed border-border bg-card/40 py-20 text-center text-muted-foreground">
          No articles match your search.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const Icon = getBlogIcon(p.icon_key);
            return (
              <Link
                key={p.slug}
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
              >
                <div
                  className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${p.cover_color}`}
                >
                  <div
                    className="absolute inset-0 opacity-25 mix-blend-overlay"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 30% 40%, white, transparent 50%), radial-gradient(circle at 70% 70%, white, transparent 40%)",
                    }}
                  />
                  <Icon className="relative h-14 w-14 text-foreground/80" strokeWidth={1.5} />
                  <span className="absolute left-4 top-4 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur">
                    {p.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary">
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between pt-5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> {formatBlogDate(p.published_at)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3 w-3" /> {p.read_time}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <section className="mt-20 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <Mail className="mx-auto h-10 w-10 opacity-90" strokeWidth={1.5} />
        <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
          Get new posts in your inbox
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          One thoughtful email a week on building, shipping and growing. No spam, unsubscribe anytime.
        </p>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="mx-auto mt-6 flex max-w-md flex-col gap-2 sm:flex-row"
        >
          <input
            type="email"
            required
            placeholder="you@example.com"
            className="flex-1 rounded-full border border-white/30 bg-background/95 px-5 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            className="rounded-full bg-background px-6 py-3 text-sm font-semibold text-foreground shadow-elevated transition-transform hover:-translate-y-0.5"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}

function PostFeatured({ post }: { post: PublicPost }) {
  const Icon = getBlogIcon(post.icon_key);
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group mt-12 grid overflow-hidden rounded-3xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated lg:grid-cols-2"
    >
      <div
        className={`relative flex min-h-[260px] items-center justify-center bg-gradient-to-br ${post.cover_color} p-10`}
      >
        <div
          className="absolute inset-0 opacity-25 mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 40%, white, transparent 50%), radial-gradient(circle at 70% 70%, white, transparent 40%)",
          }}
        />
        <Icon className="relative h-24 w-24 text-foreground/80" strokeWidth={1.4} />
        <span className="absolute left-5 top-5 rounded-full bg-background/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur">
          Featured · {post.category}
        </span>
      </div>
      <div className="flex flex-col justify-center p-8 sm:p-10">
        <h2 className="font-display text-2xl font-bold leading-tight tracking-tight transition-colors group-hover:text-primary sm:text-3xl">
          {post.title}
        </h2>
        <p className="mt-3 text-muted-foreground">{post.excerpt}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" /> {post.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> {formatBlogDate(post.published_at)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {post.read_time}
          </span>
        </div>
        <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
          Read article <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
