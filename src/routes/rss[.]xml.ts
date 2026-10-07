import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { SITE_URL } from "@/lib/seo/jsonld";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const BASE_URL = SITE_URL;
const SITE_TITLE = "NexNish Blog";
const SITE_DESC = "Tech, business, marketing and AI insights from the NexNish team.";

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        const supabaseUrl = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
        const supabaseKey =
          process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

        let posts: {
          slug: string;
          title: string;
          excerpt: string;
          category: string;
          author: string;
          published_at: string | null;
        }[] = [];

        if (supabaseUrl && supabaseKey) {
          try {
            const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
              auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
            });
            const { data } = await supabase
              .from("blog_posts")
              .select("slug,title,excerpt,category,author,published_at")
              .eq("published", true)
              .order("published_at", { ascending: false });
            posts = data ?? [];
          } catch {
            posts = [];
          }
        }

        const items = posts.map((p) => {
          const link = `${BASE_URL}/blog/${p.slug}`;
          const date = p.published_at ? new Date(p.published_at) : new Date();
          return [
            `    <item>`,
            `      <title>${escapeXml(p.title)}</title>`,
            `      <link>${link}</link>`,
            `      <guid isPermaLink="true">${link}</guid>`,
            `      <pubDate>${date.toUTCString()}</pubDate>`,
            `      <category>${escapeXml(p.category)}</category>`,
            `      <author>nexnishbd@gmail.com (${escapeXml(p.author)})</author>`,
            `      <description>${escapeXml(p.excerpt)}</description>`,
            `    </item>`,
          ].join("\n");
        });

        const lastBuild = posts[0]?.published_at
          ? new Date(posts[0].published_at).toUTCString()
          : new Date().toUTCString();

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
          `  <channel>`,
          `    <title>${escapeXml(SITE_TITLE)}</title>`,
          `    <link>${BASE_URL}/blog</link>`,
          `    <description>${escapeXml(SITE_DESC)}</description>`,
          `    <language>en-us</language>`,
          `    <lastBuildDate>${lastBuild}</lastBuildDate>`,
          `    <atom:link href="${BASE_URL}/rss.xml" rel="self" type="application/rss+xml" />`,
          ...items,
          `  </channel>`,
          `</rss>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
