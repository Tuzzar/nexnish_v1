import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPublishedPost, listPublishedPosts, type PublicPost } from "@/lib/blog-posts.functions";
import { getBlogIcon } from "@/lib/blog-icons";
import { getBlogCover } from "@/lib/blog-covers";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  breadcrumbLd,
  articleLd,
  jsonLdScript,
  ogImageUrl,
  ogImageMeta,
  SITE_URL,
} from "@/lib/seo/jsonld";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import {
  TableOfContents,
  extractHeadings,
  slugifyHeading,
} from "@/components/blog/TableOfContents";
import { ShareButtons } from "@/components/blog/ShareButtons";
import { AuthorBio } from "@/components/blog/AuthorBio";
import { RelatedPosts } from "@/components/blog/RelatedPosts";
import { PrevNextNav } from "@/components/blog/PrevNextNav";
import { Breadcrumbs } from "@/components/blog/Breadcrumbs";
import { PostCta } from "@/components/blog/PostCta";
import { brandTitle, metaDescription } from "@/lib/seo/meta";
import { formatBlogDate, formatReadTime, getLanguagePair, isBanglaPost } from "@/lib/blog";

type LoaderData = {
  post: PublicPost;
  related: PublicPost[];
  prev: PublicPost | null;
  next: PublicPost | null;
};

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }): Promise<LoaderData> => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();

    let all: PublicPost[] = [];
    try {
      all = await listPublishedPosts();
    } catch {
      all = [];
    }

    const idx = all.findIndex((p) => p.slug === post.slug);
    const prev = idx > 0 ? all[idx - 1] : null;
    const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null;
    const related = all
      .filter((p) => p.slug !== post.slug && p.category === post.category)
      .slice(0, 3);

    return { post, related, prev, next };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [{ title: "Post — NexNish" }, { name: "robots", content: "noindex" }],
      };
    }
    const { post } = loaderData;
    const url = `${SITE_URL}/blog/${params.slug}`;
    const coverUrl = `${SITE_URL}${getBlogCover(post.slug)}`;
    return {
      meta: [
        { title: brandTitle(post.title) },
        { name: "description", content: metaDescription(post.excerpt) },
        { name: "author", content: post.author },
        {
          name: "robots",
          content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
        },
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.excerpt },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { property: "og:image", content: coverUrl },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "675" },
        { property: "article:author", content: post.author },
        { property: "article:section", content: post.category },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: post.title },
        { name: "twitter:description", content: post.excerpt },
        { name: "twitter:image", content: coverUrl },
        ...(post.published_at
          ? [{ property: "article:published_time", content: post.published_at }]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${params.slug}` },
          ]),
        ),
        jsonLdScript(
          articleLd({
            title: post.title,
            description: post.excerpt,
            slug: post.slug,
            author: post.author,
            category: post.category,
            image: coverUrl,
            datePublished: post.published_at ?? new Date().toISOString(),
            inLanguage: isBanglaPost(post) ? "bn-BD" : "en-US",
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

function headingText(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(headingText).join("");
  if (children && typeof children === "object" && "props" in (children as object)) {
    const el = children as { props?: { children?: React.ReactNode } };
    return headingText(el.props?.children);
  }
  return "";
}

function PostPage() {
  const { post, related, prev, next } = Route.useLoaderData();
  const Icon = getBlogIcon(post.icon_key);
  const content = post.content || post.excerpt;
  const headings = extractHeadings(content);
  const shareUrl = `${SITE_URL}/blog/${post.slug}`;
  const lang = isBanglaPost(post) ? "bn" : "en";
  const pair = getLanguagePair(post.slug);

  return (
    <>
      <ReadingProgress />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <Breadcrumbs
          items={[{ name: "Home", to: "/" }, { name: "Blog", to: "/blog" }, { name: post.title }]}
        />

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10">
          <article className="min-w-0" lang={lang}>
            <div className="relative mb-10 h-64 sm:h-80 md:h-96 w-full overflow-hidden rounded-3xl border border-border/80 shadow-card bg-muted/20">
              <img
                src={getBlogCover(post.slug)}
                alt={post.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent pointer-events-none" />
              <span className="absolute left-5 top-5 rounded-full bg-background/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur border border-border/50">
                {post.category}
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <User className="h-4 w-4" /> {post.author}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {formatBlogDate(post.published_at)}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> {formatReadTime(post.read_time)}
              </span>
            </div>

            {pair && (
              <Link
                to="/blog/$slug"
                params={{ slug: pair.slug }}
                lang={lang === "bn" ? "en" : "bn"}
                className="mt-4 inline-flex items-center rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold text-primary transition-colors hover:border-primary/40"
              >
                {pair.label}
              </Link>
            )}

            {/* Mobile TOC + share */}
            <div className="mt-8 space-y-4 lg:hidden">
              {headings.length >= 3 && <TableOfContents headings={headings} />}
              <ShareButtons url={shareUrl} title={post.title} />
            </div>

            <div className="prose dark:prose-invert mt-10 max-w-none prose-headings:font-display prose-headings:tracking-tight prose-headings:text-foreground prose-p:text-foreground/90 prose-li:text-foreground/90 prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-blockquote:text-foreground/80 prose-blockquote:border-primary scroll-mt-24">
              {(() => {
                // Ids are generated per Markdown level so they match TableOfContents, and cached
                // by source position so re-renders (StrictMode etc.) don't bump the counters.
                const makeIdGen = () => {
                  const seen = new Map<string, number>();
                  const byOffset = new Map<number, string>();
                  return (text: string, offset?: number) => {
                    if (offset !== undefined && byOffset.has(offset)) return byOffset.get(offset)!;
                    const base = slugifyHeading(text);
                    if (!base) return base;
                    const n = seen.get(base) ?? 0;
                    seen.set(base, n + 1);
                    const id = n === 0 ? base : `${base}-${n}`;
                    if (offset !== undefined) byOffset.set(offset, id);
                    return id;
                  };
                };
                const h1Id = makeIdGen();
                const h2Id = makeIdGen();
                const h3Id = makeIdGen();
                return (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      // The post title is the page's only <h1>, so Markdown headings shift down a level.
                      h1: ({ children, node }) => (
                        <h2
                          id={h1Id(headingText(children), node?.position?.start.offset)}
                          className="scroll-mt-24"
                        >
                          {children}
                        </h2>
                      ),
                      h2: ({ children, node }) => (
                        <h3
                          id={h2Id(headingText(children), node?.position?.start.offset)}
                          className="scroll-mt-24"
                        >
                          {children}
                        </h3>
                      ),
                      h3: ({ children, node }) => (
                        <h4
                          id={h3Id(headingText(children), node?.position?.start.offset)}
                          className="scroll-mt-24"
                        >
                          {children}
                        </h4>
                      ),
                      a: ({ href, children, node: _node, ...props }) => {
                        const isExternal = !!href && /^https?:\/\//.test(href);
                        return (
                          <a
                            href={href}
                            {...(isExternal
                              ? { target: "_blank", rel: "noopener noreferrer" }
                              : {})}
                            {...props}
                          >
                            {children}
                          </a>
                        );
                      },
                      table: ({ children }) => (
                        <div className="my-6 w-full max-w-full overflow-x-auto rounded-xl border border-border">
                          <table className="min-w-full border-collapse text-sm">{children}</table>
                        </div>
                      ),
                      thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
                      th: ({ children }) => (
                        <th className="border-b border-border px-3 py-2 text-left font-semibold text-foreground">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="border-b border-border px-3 py-2 align-top text-foreground/90">
                          {children}
                        </td>
                      ),
                    }}
                  >
                    {content}
                  </ReactMarkdown>
                );
              })()}
            </div>

            <PostCta slug={post.slug} title={post.title} category={post.category} />

            <div className="mt-10">
              <ShareButtons url={shareUrl} title={post.title} />
            </div>

            <AuthorBio name={post.author} />

            <PrevNextNav prev={prev} next={next} />
            <RelatedPosts posts={related} />
          </article>

          {/* Desktop sticky sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              {headings.length >= 3 && <TableOfContents headings={headings} />}
              <ShareButtons url={shareUrl} title={post.title} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
