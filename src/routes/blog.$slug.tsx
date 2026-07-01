import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPublishedPost } from "@/lib/blog-posts.functions";
import { getBlogIcon } from "@/lib/blog-icons";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { breadcrumbLd, articleLd, jsonLdScript, ogImageUrl, ogImageMeta } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: "Post — NexNish" }] };
    const url = `https://nexnish.lovable.app/blog/${params.slug}`;
    return {
      meta: [
        { title: `${loaderData.title} — NexNish` },
        { name: "description", content: loaderData.excerpt },
        { property: "og:title", content: loaderData.title },
        { property: "og:description", content: loaderData.excerpt },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        ...ogImageMeta(
          ogImageUrl({
            title: loaderData.title,
            subtitle: loaderData.excerpt,
            tag: loaderData.category,
          }),
        ),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: loaderData.title, path: `/blog/${params.slug}` },
          ]),
        ),
        jsonLdScript(
          articleLd({
            title: loaderData.title,
            description: loaderData.excerpt,
            slug: loaderData.slug,
            author: loaderData.author,
            datePublished: loaderData.published_at ?? new Date().toISOString(),
          }),
        ),
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-md px-4 py-24 text-center text-muted-foreground">
      {error.message}
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-bold">Post not found</h1>
      <p className="mt-2 text-muted-foreground">This article doesn't exist or was unpublished.</p>
      <Link
        to="/blog"
        className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm hover:border-primary/40"
      >
        <ArrowLeft className="h-4 w-4" /> Back to blog
      </Link>
    </div>
  ),
  component: PostPage,
});

function PostPage() {
  const post = Route.useLoaderData();
  const Icon = getBlogIcon(post.icon_key);
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <Link
        to="/blog"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All posts
      </Link>

      <div
        className={`relative mb-10 flex h-56 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br ${post.cover_color}`}
      >
        <div
          className="absolute inset-0 opacity-25 mix-blend-overlay"
          style={{
            backgroundImage:
              "radial-gradient(circle at 30% 40%, white, transparent 50%), radial-gradient(circle at 70% 70%, white, transparent 40%)",
          }}
        />
        <Icon className="relative h-20 w-20 text-foreground/80" strokeWidth={1.4} />
        <span className="absolute left-5 top-5 rounded-full bg-background/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur">
          {post.category}
        </span>
      </div>

      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-6 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <User className="h-4 w-4" /> {post.author}
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-4 w-4" />
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : ""}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" /> {post.read_time}
        </span>
      </div>

      <div className="prose prose-invert mt-10 max-w-none prose-headings:font-display prose-headings:tracking-tight prose-a:text-primary prose-strong:text-foreground prose-code:text-primary">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content || post.excerpt}</ReactMarkdown>
      </div>
    </article>
  );
}
