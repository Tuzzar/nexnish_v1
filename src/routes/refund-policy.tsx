import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { breadcrumbLd, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

const UPDATED = "October 8, 2026";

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

const SECTIONS: LegalSection[] = [
  {
    id: "services",
    heading: "Web services (one-time projects)",
    body: (
      <>
        <p>
          You only pay for work that's actually delivered. If we can't deliver what was agreed in
          your quote after the included revision rounds, you get a refund on the undelivered work.
        </p>
        <ul>
          <li>
            <strong>Before work starts</strong> — full refund of your upfront payment.
          </li>
          <li>
            <strong>During the project</strong> — refund of the upfront payment minus the value of
            stages already completed and approved (e.g. discovery, design).
          </li>
          <li>
            <strong>After final delivery and approval</strong> — no refund, but your 30-day free
            bug-fixing period still applies.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "monthly",
    heading: "Monthly plans (maintenance, SEO)",
    body: (
      <p>
        You can cancel any time before your next billing date and you won't be charged again. The
        current month isn't refunded once work for that month has started.
      </p>
    ),
  },
  {
    id: "products",
    heading: "Digital products",
    body: (
      <>
        <p>
          Because digital products are delivered instantly, they're non-refundable once downloaded.
          We'll still make it right — you're eligible for a full refund if:
        </p>
        <ul>
          <li>the files are broken or missing and we can't fix them within 7 days,</li>
          <li>the product is materially different from its description, or</li>
          <li>you were charged twice for the same product.</li>
        </ul>
        <p>Refund requests for products must be made within 7 days of purchase.</p>
      </>
    ),
  },
  {
    id: "how-to-request",
    heading: "How to request a refund",
    body: (
      <p>
        Contact us by email or WhatsApp with your name, the project or product, your payment
        reference, and the reason. We'll reply within 2 business days.
      </p>
    ),
  },
  {
    id: "processing",
    heading: "How refunds are paid",
    body: (
      <p>
        Approved refunds are sent within 7–10 business days to the original payment method (bKash,
        Nagad, Rocket, bank transfer, or card/PayPal). Fees charged by payment providers, if any,
        may be deducted. See our <Link to="/terms">Terms of Service</Link> for full payment terms.
      </p>
    ),
  },
];

function RefundPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Refund Policy"
      intro="Simple rule: you pay for work that's delivered. Here's exactly how refunds work for services, monthly plans and digital products."
      updated={UPDATED}
      sections={SECTIONS}
    />
  );
}
