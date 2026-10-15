import { createFileRoute } from "@tanstack/react-router";
import { LegalMarkdownPage } from "@/components/legal/LegalPage";
import { breadcrumbLd, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — NexNish" },
      {
        name: "description",
        content:
          "Terms for using NexNish services, digital products and free tools — payments, ownership, licensing and support.",
      },
      { property: "og:title", content: "Terms of Service — NexNish" },
      { property: "og:url", content: `${SITE_URL}/terms` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/terms` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Terms of Service", path: "/terms" },
        ]),
      ),
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return <LegalMarkdownPage page="terms" title="Terms of Service" />;
}
