import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { ToolGuide } from "@/components/tools/ToolGuide";
import { cmsFromMatches } from "@/lib/cms/context";
import { findTool } from "@/lib/cms/collections/tools";
import {
  breadcrumbLd,
  faqLd,
  jsonLdScript,
  ogImageMeta,
  ogImageUrl,
  SITE_URL,
  softwareAppLd,
} from "@/lib/seo/jsonld";

function toolSlugFromPath(pathname: string) {
  return pathname.replace(/^\/tools\/?/, "").replace(/\/$/, "");
}

export const Route = createFileRoute("/tools")({
  // Shared SEO for every /tools/<slug> page: canonical, OG image, breadcrumb, app + FAQ schema.
  head: ({ matches }) => {
    const slug = toolSlugFromPath(matches[matches.length - 1]?.pathname ?? "");
    const tool = findTool(cmsFromMatches(matches).tools, slug);
    if (!tool) return {};
    const url = `${SITE_URL}${tool.to}`;
    const content = tool;
    return {
      meta: [
        { property: "og:url", content: url },
        ...ogImageMeta(
          ogImageUrl({ title: tool.title, subtitle: tool.description, tag: "Free Tool" }),
        ),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        jsonLdScript(
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Tools", path: "/tools" },
            { name: tool.title, path: tool.to },
          ]),
        ),
        jsonLdScript(
          softwareAppLd({ name: tool.title, description: tool.description, path: tool.to }),
        ),
        ...(content.faq.length ? [jsonLdScript(faqLd(content.faq))] : []),
      ],
    };
  },
  component: ToolsLayout,
});

function ToolsLayout() {
  const slug = toolSlugFromPath(useLocation({ select: (l) => l.pathname }));
  return (
    <>
      <Outlet />
      {slug && <ToolGuide slug={slug} />}
    </>
  );
}
