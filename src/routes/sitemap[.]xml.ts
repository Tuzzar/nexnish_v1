import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { PORTFOLIO } from "@/lib/portfolio";

const BASE_URL = "https://nexnish.lovable.app";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/products", changefreq: "weekly", priority: "0.8" },
  { path: "/services", changefreq: "weekly", priority: "0.8" },
  { path: "/pricing", changefreq: "monthly", priority: "0.8" },
  { path: "/portfolio", changefreq: "monthly", priority: "0.7" },
  ...PORTFOLIO.map((p) => ({
    path: `/portfolio/${p.slug}`,
    changefreq: "monthly" as const,
    priority: "0.6",
  })),
  { path: "/blog", changefreq: "weekly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/faq", changefreq: "monthly", priority: "0.6" },
  { path: "/reviews", changefreq: "weekly", priority: "0.6" },
  { path: "/tools", changefreq: "weekly", priority: "0.9" },
  { path: "/tools/image-compressor", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/image-converter", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/bg-remover", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/courier-check", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/word-counter", changefreq: "monthly", priority: "0.7" },
  { path: "/tools/qr-generator", changefreq: "monthly", priority: "0.7" },
  { path: "/tools/color-palette", changefreq: "monthly", priority: "0.7" },
  { path: "/tools/slug-generator", changefreq: "monthly", priority: "0.7" },
  { path: "/tools/passport-photo", changefreq: "monthly", priority: "0.8" },
  { path: "/tools/photo-enhancer", changefreq: "monthly", priority: "0.8" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Fetch published blog post slugs
        const { createClient } = await import("@supabase/supabase-js");
        const supabase = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_PUBLISHABLE_KEY!,
          { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
        );
        const { data: postRows } = await supabase
          .from("blog_posts")
          .select("slug")
          .eq("published", true);
        const blogEntries: SitemapEntry[] = (postRows ?? []).map((p) => ({
          path: `/blog/${p.slug}`,
          changefreq: "monthly",
          priority: "0.6",
        }));

        const all = [...entries, ...blogEntries];
        const urls = all.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
