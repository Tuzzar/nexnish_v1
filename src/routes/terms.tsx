import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { breadcrumbLd, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

const UPDATED = "October 8, 2026";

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

const SECTIONS: LegalSection[] = [
  {
    id: "agreement",
    heading: "Agreement",
    body: (
      <p>
        By using nexnish.com, our free tools, buying a digital product or hiring us for a service,
        you agree to these terms. If a signed proposal or contract exists for your project, that
        document takes priority where it differs from these terms.
      </p>
    ),
  },
  {
    id: "services",
    heading: "Services & project scope",
    body: (
      <>
        <p>
          Every project starts with a written quote that lists the scope, deliverables, timeline and
          price. Work outside that scope is quoted separately before we start it.
        </p>
        <ul>
          <li>Each plan includes the number of revision rounds stated in your quote.</li>
          <li>
            Timelines depend on receiving content, feedback and access from you on time. Delays on
            either side move the delivery date accordingly.
          </li>
          <li>
            Every project includes <strong>30 days of free post-launch bug fixing</strong>. New
            features or changes after that are billed separately or covered by a maintenance plan.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "payments",
    heading: "Payments",
    body: (
      <>
        <ul>
          <li>
            One-time projects: <strong>50% upfront</strong> to start,{" "}
            <strong>50% on delivery</strong>.
          </li>
          <li>Monthly plans are billed at the start of each billing cycle.</li>
          <li>Prices are in Bangladeshi Taka (BDT) unless your quote says otherwise.</li>
          <li>
            We accept bKash, Nagad, Rocket and bank transfer in Bangladesh, and Stripe, PayPal or
            Wise for international clients.
          </li>
        </ul>
        <p>
          Refunds are covered by our <Link to="/refund-policy">Refund Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "ownership",
    heading: "Ownership of work",
    body: (
      <p>
        Once the project is <strong>paid in full</strong>, you own the final source code, design
        files and content we created for you, and we hand over repository and account access.
        Third-party items (fonts, plugins, stock images, open-source libraries) remain under their
        own licenses. We may show the finished work in our portfolio unless you ask us not to.
      </p>
    ),
  },
  {
    id: "products",
    heading: "Digital products & licensing",
    body: (
      <ul>
        <li>
          Each purchase includes a <strong>commercial license for a single end-product</strong>,
          unless the product listing says otherwise.
        </li>
        <li>
          You may not resell, share, or redistribute the original files (as-is or modified) as a
          competing template, kit or product.
        </li>
        <li>Updates to a product you bought are free for the life of the product.</li>
      </ul>
    ),
  },
  {
    id: "free-tools",
    heading: "Free tools",
    body: (
      <p>
        Our free tools are provided “as is” at no cost. They run in your browser and we do our best
        to keep them accurate, but we can't guarantee results for every file. Please keep a backup
        of important documents. Don't use the tools for anything unlawful, including editing
        documents you don't have the right to modify.
      </p>
    ),
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    body: (
      <p>
        Don't misuse the website — for example by sending spam through our forms, attempting to
        access admin areas, or overloading our services. We may block access or remove content (such
        as reviews) that is abusive, misleading or unlawful.
      </p>
    ),
  },
  {
    id: "liability",
    heading: "Limitation of liability",
    body: (
      <p>
        We're responsible for delivering what we agreed in your quote. To the extent allowed by law,
        our total liability for any claim is limited to the amount you paid us for the service or
        product in question. We aren't liable for indirect losses such as lost profits or data.
      </p>
    ),
  },
  {
    id: "law",
    heading: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of Bangladesh. We'll always try to resolve any issue
        directly and in good faith first.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes to these terms",
    body: (
      <p>
        We may update these terms occasionally. Changes don't affect projects already under a signed
        quote. See also our <Link to="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
];

function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      intro="The rules for working with NexNish — written in plain language so you know exactly what to expect."
      updated={UPDATED}
      sections={SECTIONS}
    />
  );
}
