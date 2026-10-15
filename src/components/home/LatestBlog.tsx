import { Link } from "@tanstack/react-router";
import { Section, SectionHeader } from "./Section";

const POSTS = [
  {
    slug: "chatgpt-vs-claude-vs-gemini-vs-grok",
    tag: "AI Review",
    title: "ChatGPT vs Claude vs Gemini vs Grok — Which AI is Best in 2026?",
    excerpt:
      "Hands-on comparison of top AI frontier models for coding, reasoning, and product workflows.",
    date: "Jun 18, 2026",
    read: "8 min",
    cover: "/assets/blog/chatgpt-vs-claude-vs-gemini-vs-grok.jpg",
  },
  {
    slug: "how-to-make-money-online-bangladesh",
    tag: "Online Income",
    title: "How to Make Money Online in Bangladesh — 12 Real Ways for Beginners",
    excerpt:
      "A realistic breakdown of modern online income channels, freelancing, and digital products.",
    date: "Jun 12, 2026",
    read: "9 min",
    cover: "/assets/blog/how-to-make-money-online-bangladesh.svg",
  },
  {
    slug: "compress-images-without-losing-quality",
    tag: "Free Tools",
    title: "How to Compress Images Without Losing Quality (Zero Lag, No Signup)",
    excerpt:
      "Lossless client-side image compression that shrinks file sizes up to 85% with zero quality loss.",
    date: "Jun 03, 2026",
    read: "5 min",
    cover: "/assets/blog/compress-images-without-losing-quality.jpg",
  },
];

export function LatestBlog() {
  return (
    <Section className="bg-surface/20">
      <SectionHeader
        eyebrow="Blog"
        titleKey="section.blog.title"
        subKey="section.blog.sub"
        to="/blog"
      />
      <div className="grid gap-6 lg:grid-cols-3">
        {POSTS.map((p) => (
          <Link
            key={p.slug}
            to="/blog/$slug"
            params={{ slug: p.slug }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-card transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
          >
            <div className="relative h-48 overflow-hidden bg-surface">
              <img
                src={p.cover}
                alt={p.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full border border-border/60 bg-background/85 text-foreground px-3 py-1 text-xs font-semibold shadow-soft backdrop-blur-md">
                {p.tag}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h3 className="font-display text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                {p.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{p.excerpt}</p>
              <div className="mt-auto pt-5 text-xs font-medium text-muted-foreground">
                {p.date} · {p.read}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}
