import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { listPublishedPosts, type PublicPost } from "@/lib/blog-posts.functions";
import { getBlogIcon } from "@/lib/blog-icons";
import { getBlogCover } from "@/lib/blog-covers";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Mail,
  PenLine,
  Rss,
  Search,
  User,
  Star,
} from "lucide-react";
import {
  BLOG_CATEGORIES,
  formatBlogDate,
  formatReadTime,
  getCategoryIcon,
  isBanglaPost,
} from "@/lib/blog";
import {
  breadcrumbLd,
  articleLd,
  jsonLdScript,
  ogImageUrl,
  ogImageMeta,
  SITE_URL,
} from "@/lib/seo/jsonld";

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
      { title: "Blog — Freelancing, Online Business & AI Guides | NexNish" },
      {
        name: "description",
        content:
          "Practical guides in English and Bangla on freelancing, online business in Bangladesh, AI tools and free web tools — from the NexNish team.",
      },
      { property: "og:title", content: "Blog — NexNish" },
      {
        property: "og:description",
        content: "Tech, business, marketing and AI — written by builders, for builders.",
      },
      { property: "og:url", content: `${SITE_URL}/blog` },
      ...ogImageMeta(
        ogImageUrl({
          title: "NexNish Blog",
          subtitle: "Tech, business, marketing & AI — by builders, for builders.",
          tag: "Blog",
        }),
      ),
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/blog` }],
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
  const [lang, setLang] = useState<"all" | "en" | "bn">("all");
  const [query, setQuery] = useState("");

  const featured = posts.find((p) => p.featured) ?? posts[0];
  const isDefaultView = filter === "All" && lang === "all" && !query.trim();

  // Only show categories that actually have posts (known ones first, then any new ones).
  const categories = useMemo(() => {
    const used = new Set(posts.map((p) => p.category));
    const known = BLOG_CATEGORIES.filter((c) => used.has(c.key));
    const extra = [...used]
      .filter((c) => !BLOG_CATEGORIES.some((k) => k.key === c))
      .map((c) => ({ key: c, label: c, icon: getCategoryIcon(c) }));
    return [{ key: "All", label: "All", icon: Star }, ...known, ...extra];
  }, [posts]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      // The featured post is already shown in the hero on the default view.
      if (isDefaultView && featured && p.slug === featured.slug) return false;
      const matchesCat = filter === "All" || p.category === filter;
      const matchesLang = lang === "all" || (lang === "bn") === isBanglaPost(p);
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesLang && matchesQ;
    });
  }, [filter, lang, query, posts, featured, isDefaultView]);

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
          Practical guides in English and বাংলা — freelancing, online business in Bangladesh, AI
          tools and web tools, written by the NexNish team.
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

      {featured && <PostFeatured post={featured} />}

      <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex shrink-0 rounded-full border border-border bg-card p-1 text-xs font-semibold">
            {(
              [
                ["all", "All languages"],
                ["en", "English"],
                ["bn", "বাংলা"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setLang(key)}
                aria-pressed={lang === key}
                className={`rounded-full px-3 py-1 transition-colors ${
                  lang === key
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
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
                <div className="relative h-48 w-full overflow-hidden bg-muted/30">
                  <img
                    src={getBlogCover(p.slug)}
                    alt={p.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-60" />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur border border-border/50">
                    {p.category}
                  </span>
                  {isBanglaPost(p) && (
                    <span className="absolute right-3.5 top-3.5 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-bold backdrop-blur border border-border/50">
                      বাংলা
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3
                    lang={isBanglaPost(p) ? "bn" : "en"}
                    className="font-display text-lg font-semibold leading-snug transition-colors group-hover:text-primary"
                  >
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between pt-5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" /> {formatBlogDate(p.published_at)}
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
      )}

      <section className="mt-20 overflow-hidden rounded-3xl border border-border bg-[image:var(--gradient-sunset)] p-8 text-center text-primary-foreground sm:p-12">
        <Mail className="mx-auto h-10 w-10 opacity-90" strokeWidth={1.5} />
        <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
          Get new posts in your inbox
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
          One thoughtful email a week on building, shipping and growing. No spam, unsubscribe
          anytime.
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
  const coverUrl = getBlogCover(post.slug);
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: post.slug }}
      className="group mt-12 grid overflow-hidden rounded-3xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated lg:grid-cols-2"
    >
      <div className="relative min-h-[260px] sm:min-h-[320px] overflow-hidden bg-muted/30">
        <img
          src={coverUrl}
          alt={post.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-60" />
        <span className="absolute left-5 top-5 rounded-full bg-background/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur border border-border/50">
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
            <Clock className="h-3.5 w-3.5" /> {formatReadTime(post.read_time)}
          </span>
        </div>
        <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-primary">
          Read article <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
