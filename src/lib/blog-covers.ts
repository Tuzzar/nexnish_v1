/**
 * Centralized registry of blog cover images for all published posts and static posts.
 * Dark-first, futuristic tech & agency aesthetic with no humans.
 */

export const BLOG_COVERS: Record<string, string> = {
  // AI Topics
  "chatgpt-vs-claude-vs-gemini-vs-grok": "/assets/blog/chatgpt-vs-claude-vs-gemini-vs-grok.jpg",
  "chatgpt-diye-income": "/assets/blog/chatgpt-diye-income.jpg",
  "ai-features-without-hype": "/assets/blog/ai-features-without-hype.jpg",

  // Image & Optimization Tools
  "compress-images-without-losing-quality": "/assets/blog/compress-images-without-losing-quality.jpg",
  "chobir-size-komano": "/assets/blog/chobir-size-komano.jpg",

  // Marketing & Growth
  "best-ai-tools-for-marketing": "/assets/blog/best-ai-tools-for-marketing.jpg",
  "seo-basics-2026": "/assets/blog/seo-basics-2026.svg",

  // Fintech & Mobile Banking
  "bkash-vs-nagad-business": "/assets/blog/bkash-vs-nagad-business.svg",

  // E-Commerce & Courier Logistics
  "pathao-vs-steadfast-vs-redx": "/assets/blog/pathao-vs-steadfast-vs-redx.svg",

  // Freelancing & Online Business
  "how-to-make-money-online-bangladesh": "/assets/blog/how-to-make-money-online-bangladesh.svg",
  "online-income-bangladesh": "/assets/blog/online-income-bangladesh.svg",
  "freelancing-shuru-korben-kivabe": "/assets/blog/freelancing-shuru-korben-kivabe.svg",
  "14-day-product-playbook": "/assets/blog/14-day-product-playbook.svg",
  "first-1000-customers": "/assets/blog/online-income-bangladesh.svg",

  // Tech, React & Backend
  "react-19-server-components": "/assets/blog/react-19-server-components.svg",
  "tailwind-v4-tour": "/assets/blog/tailwind-v4-tour.svg",
  "supabase-rls-patterns": "/assets/blog/supabase-rls-patterns.svg",
  "best-ai-coding-tools": "/assets/blog/chatgpt-vs-claude-vs-gemini-vs-grok.jpg",
};

export const DEFAULT_BLOG_COVER = "/assets/blog/default-cover.svg";

export function getBlogCover(slug: string): string {
  return BLOG_COVERS[slug] ?? DEFAULT_BLOG_COVER;
}
