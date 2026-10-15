import { createFileRoute } from "@tanstack/react-router";
import { LegalMarkdownPage } from "@/components/legal/LegalPage";
import { breadcrumbLd, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — NexNish" },
      {
        name: "description",
        content:
          "How NexNish collects, uses and protects your data. Our free tools process files entirely in your browser — nothing is uploaded.",
      },
      { property: "og:title", content: "Privacy Policy — NexNish" },
      { property: "og:url", content: `${SITE_URL}/privacy` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/privacy` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Privacy Policy", path: "/privacy" },
        ]),
      ),
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LegalMarkdownPage page="privacy" title="Privacy Policy" />;
}
