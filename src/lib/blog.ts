import {
  Cpu,
  TrendingUp,
  Megaphone,
  Bot,
  GraduationCap,
  Star,
  type LucideIcon,
} from "lucide-react";

export type BlogCategory = "Tech" | "Business" | "Marketing" | "AI" | "Tutorials" | "Reviews";

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  author: string;
  date: string; // ISO
  readTime: string;
  icon: LucideIcon;
  color: string;
  featured?: boolean;
};

export const BLOG_CATEGORIES: { key: BlogCategory | "All"; label: string; icon: LucideIcon }[] = [
  { key: "All", label: "All", icon: Star },
  { key: "Tech", label: "Tech", icon: Cpu },
  { key: "Business", label: "Business", icon: TrendingUp },
  { key: "Marketing", label: "Marketing", icon: Megaphone },
  { key: "AI", label: "AI", icon: Bot },
  { key: "Tutorials", label: "Tutorials", icon: GraduationCap },
  { key: "Reviews", label: "Reviews", icon: Star },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "ai-features-without-hype",
    title: "Building useful AI features without the hype",
    excerpt:
      "How to add real value with AI in your product — from prompts to RAG — without falling for the trends.",
    category: "AI",
    author: "NexNish Team",
    date: "2026-06-18",
    readTime: "6 min",
    icon: Bot,
    color: "from-fuchsia-500/30 to-violet-500/10",
    featured: true,
  },
  {
    slug: "14-day-product-playbook",
    title: "From idea to launch — the 14-day product playbook",
    excerpt:
      "A day-by-day breakdown of how solo builders ship a polished product in two weeks without burning out.",
    category: "Business",
    author: "Nishan",
    date: "2026-06-12",
    readTime: "9 min",
    icon: TrendingUp,
    color: "from-emerald-500/30 to-teal-500/10",
    featured: true,
  },
  {
    slug: "seo-basics-2026",
    title: "SEO basics that still move the needle in 2026",
    excerpt: "Forget the gimmicks. These fundamentals still drive organic traffic for modern websites.",
    category: "Marketing",
    author: "NexNish Team",
    date: "2026-06-03",
    readTime: "7 min",
    icon: Megaphone,
    color: "from-rose-500/30 to-pink-500/10",
  },
  {
    slug: "react-19-server-components",
    title: "React 19 Server Components — what changed",
    excerpt: "A practical look at React Server Components and when you should actually use them.",
    category: "Tech",
    author: "Nishan",
    date: "2026-05-26",
    readTime: "8 min",
    icon: Cpu,
    color: "from-sky-500/30 to-blue-500/10",
  },
  {
    slug: "tailwind-v4-tour",
    title: "A guided tour of Tailwind v4",
    excerpt: "Native CSS variables, zero config and Lightning-fast builds — what's new in Tailwind 4.",
    category: "Tutorials",
    author: "NexNish Team",
    date: "2026-05-20",
    readTime: "5 min",
    icon: GraduationCap,
    color: "from-amber-500/30 to-orange-500/10",
  },
  {
    slug: "best-ai-coding-tools",
    title: "The best AI coding tools we use every day",
    excerpt: "An honest review of AI tools that actually save us time as a small product team.",
    category: "Reviews",
    author: "Nishan",
    date: "2026-05-10",
    readTime: "10 min",
    icon: Star,
    color: "from-orange-500/30 to-amber-500/10",
  },
  {
    slug: "supabase-rls-patterns",
    title: "Supabase RLS patterns that scale",
    excerpt: "Battle-tested row level security patterns for multi-tenant SaaS on Supabase.",
    category: "Tech",
    author: "NexNish Team",
    date: "2026-04-28",
    readTime: "11 min",
    icon: Cpu,
    color: "from-indigo-500/30 to-blue-500/10",
  },
  {
    slug: "first-1000-customers",
    title: "How we got our first 1,000 customers",
    excerpt: "A no-fluff breakdown of the channels, content and tactics that actually worked for us.",
    category: "Business",
    author: "Nishan",
    date: "2026-04-15",
    readTime: "8 min",
    icon: TrendingUp,
    color: "from-emerald-500/30 to-green-500/10",
  },
];

export function formatBlogDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
