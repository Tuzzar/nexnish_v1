import { createFileRoute } from "@tanstack/react-router";
import { LegalMarkdownPage } from "@/components/legal/LegalPage";
import { breadcrumbLd, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "Refund Policy — NexNish" },
      {
        name: "description",
        content:
          "NexNish refund policy for web development services, monthly plans and digital products — clear, fair and simple.",
      },
      { property: "og:title", content: "Refund Policy — NexNish" },
      { property: "og:url", content: `${SITE_URL}/refund-policy` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/refund-policy` }],
    scripts: [
      jsonLdScript(
        breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Refund Policy", path: "/refund-policy" },
        ]),
      ),
    ],
  }),
  component: RefundPage,
});

function RefundPage() {
  return <LegalMarkdownPage page="refund" title="Refund Policy" />;
}
