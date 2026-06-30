import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { BLOG_POSTS } from "@/lib/blog";

const BASE_URL = "https://nexnish.lovable.app";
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
        const posts = [...BLOG_POSTS].sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );

        const items = posts.map((p) => {
          const link = `${BASE_URL}/blog/${p.slug}`;
          return [
            `    <item>`,
            `      <title>${escapeXml(p.title)}</title>`,
            `      <link>${link}</link>`,
            `      <guid isPermaLink="true">${link}</guid>`,
            `      <pubDate>${new Date(p.date).toUTCString()}</pubDate>`,
            `      <category>${escapeXml(p.category)}</category>`,
            `      <author>noreply@nexnish.lovable.app (${escapeXml(p.author)})</author>`,
            `      <description>${escapeXml(p.excerpt)}</description>`,
            `    </item>`,
          ].join("\n");
        });

        const lastBuild = posts[0]
          ? new Date(posts[0].date).toUTCString()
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
