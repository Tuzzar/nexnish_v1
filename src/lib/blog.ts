import {
  Briefcase,
  Cpu,
  TrendingUp,
  Megaphone,
  Bot,
  GraduationCap,
  Star,
  Wrench,
  type LucideIcon,
} from "lucide-react";

// Blog posts live in Supabase (`blog_posts`); this file holds shared blog helpers.

export const BLOG_CATEGORIES: { key: string; label: string; icon: LucideIcon }[] = [
  { key: "Freelancing", label: "Freelancing", icon: Briefcase },
  { key: "Business", label: "Business", icon: TrendingUp },
  { key: "AI", label: "AI", icon: Bot },
  { key: "Tools", label: "Tools", icon: Wrench },
  { key: "Tutorials", label: "Tutorials", icon: GraduationCap },
  { key: "Reviews", label: "Reviews", icon: Star },
  { key: "Tech", label: "Tech", icon: Cpu },
  { key: "Marketing", label: "Marketing", icon: Megaphone },
];

export function getCategoryIcon(category: string): LucideIcon {
  return BLOG_CATEGORIES.find((c) => c.key === category)?.icon ?? Star;
}

/**
 * True when the text is written for a Bangla audience. Bangla posts often mix in English
 * brand names (bKash, ChatGPT…), so a sizeable share of Bangla script is enough.
 */
export function isBangla(text: string) {
  const bn = (text.match(/[\u0980-\u09FF]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  return bn > 0 && bn >= latin * 0.3;
}

/** Detect a post's language from its title + excerpt (titles often mix in English brand names). */
export function isBanglaPost(post: { title: string; excerpt: string }) {
  return isBangla(`${post.title} ${post.excerpt}`);
}

// English ↔ Bangla posts on the same topic (not exact translations, so no hreflang).
const LANGUAGE_PAIRS: [string, string][] = [
  ["how-to-make-money-online-bangladesh", "online-income-bangladesh"],
  ["compress-images-without-losing-quality", "chobir-size-komano"],
];

export function getLanguagePair(slug: string) {
  for (const [en, bn] of LANGUAGE_PAIRS) {
    if (slug === en) return { slug: bn, label: "এই বিষয়ে বাংলায় পড়ুন →" };
    if (slug === bn) return { slug: en, label: "Read this topic in English →" };
  }
  return null;
}

/** Normalise stored read times ("15 min", "18 min read") to "15 min read". */
export function formatReadTime(readTime: string) {
  const n = readTime.match(/\d+/)?.[0];
  return n ? `${n} min read` : readTime;
}

/** Estimate read time from Markdown content at ~200 words per minute. */
export function estimateReadTime(content: string) {
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export function formatBlogDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
