import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { SITE_URL } from "@/lib/seo/jsonld";
import { loadCmsSnapshot } from "@/lib/cms/cms.functions";
import { cmsFromSnapshot } from "@/lib/cms/context";
import { BLOG_COVERS } from "@/lib/blog-covers";

const BASE_URL = SITE_URL;

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const todayIso = new Date().toISOString().split("T")[0];

const staticEntries: SitemapEntry[] = [
  { path: "/", lastmod: todayIso, changefreq: "weekly", priority: "1.0" },
  { path: "/about", lastmod: todayIso, changefreq: "monthly", priority: "0.6" },
  { path: "/products", lastmod: todayIso, changefreq: "weekly", priority: "0.8" },
  { path: "/services", lastmod: todayIso, changefreq: "weekly", priority: "0.8" },
  { path: "/pricing", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/portfolio", lastmod: todayIso, changefreq: "monthly", priority: "0.7" },
  { path: "/blog", lastmod: todayIso, changefreq: "weekly", priority: "0.8" },
  { path: "/contact", lastmod: todayIso, changefreq: "monthly", priority: "0.5" },
  { path: "/faq", lastmod: todayIso, changefreq: "monthly", priority: "0.6" },
  { path: "/reviews", lastmod: todayIso, changefreq: "weekly", priority: "0.6" },
  { path: "/privacy", lastmod: todayIso, changefreq: "yearly", priority: "0.3" },
  { path: "/terms", lastmod: todayIso, changefreq: "yearly", priority: "0.3" },
  { path: "/refund-policy", lastmod: todayIso, changefreq: "yearly", priority: "0.3" },
  { path: "/tools", lastmod: todayIso, changefreq: "weekly", priority: "0.9" },
  { path: "/tools/pdf-editor", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/invoice-generator", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/pdf-tools", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/signature-pad", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/image-compressor", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/image-converter", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/bg-remover", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/word-counter", lastmod: todayIso, changefreq: "monthly", priority: "0.7" },
  { path: "/tools/qr-generator", lastmod: todayIso, changefreq: "monthly", priority: "0.7" },
  { path: "/tools/color-palette", lastmod: todayIso, changefreq: "monthly", priority: "0.7" },
  { path: "/tools/slug-generator", lastmod: todayIso, changefreq: "monthly", priority: "0.7" },
  { path: "/tools/passport-photo", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
  { path: "/tools/photo-enhancer", lastmod: todayIso, changefreq: "monthly", priority: "0.8" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let blogEntries: SitemapEntry[] = [];

        // Products and services come from the CMS (built-in content if it's unavailable).
        const cms = cmsFromSnapshot(await loadCmsSnapshot().catch(() => undefined));
        const cmsEntries: SitemapEntry[] = [
          ...cms.products.map((p) => ({
            path: `/products/${p.slug}`,
            lastmod: todayIso,
            changefreq: "monthly" as const,
            priority: "0.7",
          })),
          ...cms.portfolio.map((p) => ({
            path: `/portfolio/${p.slug}`,
            lastmod: todayIso,
            changefreq: "monthly" as const,
            priority: "0.6",
          })),
          ...cms.services.map((s) => ({
            path: `/services/${s.slug}`,
            lastmod: todayIso,
            changefreq: "monthly" as const,
            priority: "0.7",
          })),
        ];

        try {
          const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
          const supabaseKey =
            process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

          if (supabaseUrl && supabaseKey) {
            const { createClient } = await import("@supabase/supabase-js");
            const supabase = createClient(supabaseUrl, supabaseKey, {
              auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
            });
            const { data: postRows } = await supabase
              .from("blog_posts")
              .select("slug, published_at")
              .eq("published", true);

            if (postRows && postRows.length > 0) {
              blogEntries = postRows.map((p) => ({
                path: `/blog/${p.slug}`,
                lastmod: p.published_at
                  ? new Date(p.published_at).toISOString().split("T")[0]
                  : todayIso,
                changefreq: "monthly",
                priority: "0.7",
              }));
            }
          }
        } catch {
          // Gracefully fallback to registered blog slugs if DB is temporarily unreachable
        }

        // If no DB posts retrieved, populate from registered slugs
        if (blogEntries.length === 0) {
          blogEntries = Object.keys(BLOG_COVERS).map((slug) => ({
            path: `/blog/${slug}`,
            lastmod: todayIso,
            changefreq: "monthly",
            priority: "0.7",
          }));
        }

        const all = [...staticEntries, ...cmsEntries, ...blogEntries];
        const urls = all.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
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
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=3600",
          },
        });
      },
    },
  },
});
