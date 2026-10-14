import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/legal/LegalPage";
import { useContact } from "@/lib/cms/context";
import { breadcrumbLd, jsonLdScript, SITE_URL } from "@/lib/seo/jsonld";

const UPDATED = "October 8, 2026";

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

const SECTIONS: LegalSection[] = [
  {
    id: "overview",
    heading: "Overview",
    body: (
      <p>
        This policy explains what information NexNish (“we”, “us”) collects when you use{" "}
        <strong>nexnish.com</strong>, our free tools, digital products and services, and how we use
        it. We collect as little as possible and never sell your data.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    heading: "Information we collect",
    body: (
      <>
        <p>We only collect information you choose to give us:</p>
        <ul>
          <li>
            <strong>Contact form</strong> — your name, email and/or WhatsApp number, and your
            message.
          </li>
          <li>
            <strong>Newsletter</strong> — your email address.
          </li>
          <li>
            <strong>Reviews</strong> — your name, optional role/company, optional email, rating and
            review text. Only name, role, rating and text are shown publicly after moderation.
          </li>
          <li>
            <strong>Client projects</strong> — information you share with us over email, WhatsApp or
            calls to scope and deliver your project.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "free-tools",
    heading: "Free tools — your files stay on your device",
    body: (
      <>
        <p>
          All our free tools (image compressor, background remover, PDF editor, passport photo
          maker, invoice generator and others) run <strong>entirely in your browser</strong>. Your
          images, PDFs and text are processed on your device and are never uploaded to our servers.
        </p>
        <p>
          Some AI-powered tools (such as the background remover and passport photo maker) download
          an AI model file from a third-party CDN the first time you use them. Only the model is
          downloaded — your images are not sent anywhere.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use",
    heading: "How we use your information",
    body: (
      <ul>
        <li>To reply to your enquiry and send quotes.</li>
        <li>To deliver projects, products and support you've requested.</li>
        <li>To send newsletter emails if you subscribed — you can unsubscribe at any time.</li>
        <li>To display approved reviews on our website.</li>
        <li>To keep the website secure and prevent spam or abuse.</li>
      </ul>
    ),
  },
  {
    id: "storage",
    heading: "Cookies & local storage",
    body: (
      <p>
        We don't use advertising or tracking cookies. Your browser's local storage is used only to
        remember your theme (light/dark) and language (English/Bangla) preferences. You can clear
        these at any time from your browser settings.
      </p>
    ),
  },
  {
    id: "third-parties",
    heading: "Third-party services",
    body: (
      <>
        <p>We rely on a small number of trusted providers to run the website:</p>
        <ul>
          <li>
            <strong>Supabase</strong> — secure database for contact messages, newsletter
            subscriptions and reviews.
          </li>
          <li>
            <strong>Cloudflare</strong> — hosting and content delivery.
          </li>
          <li>
            <strong>Google Fonts</strong> — web fonts (your browser requests fonts directly from
            Google).
          </li>
          <li>
            <strong>WhatsApp</strong> — only when you click a WhatsApp link to message us.
          </li>
          <li>
            <strong>Payment providers</strong> (bKash, Nagad, Rocket, banks, Stripe, PayPal, Wise) —
            when you pay us, the payment is handled by the provider under their own privacy policy.
            We don't store your card or wallet credentials.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "retention",
    heading: "Data retention & security",
    body: (
      <p>
        We keep contact messages and project communication for as long as needed to serve you and
        meet legal or accounting obligations. Newsletter emails are kept until you unsubscribe. Data
        is stored with access controls and encrypted connections (HTTPS).
      </p>
    ),
  },
  {
    id: "your-rights",
    heading: "Your rights",
    body: (
      <p>
        You can ask us to show, correct or delete the personal information we hold about you, or to
        remove your review. Email <ContactEmail /> and we'll respond within 14 days.
      </p>
    ),
  },
  {
    id: "children",
    heading: "Children",
    body: (
      <p>
        Our services are not directed at children under 13, and we don't knowingly collect their
        personal information.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. The “Last updated” date above shows the latest
        version. See also our <Link to="/terms">Terms of Service</Link> and{" "}
        <Link to="/refund-policy">Refund Policy</Link>.
      </p>
    ),
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="Short version: we collect only what you send us, your tool files never leave your device, and we never sell your data."
      updated={UPDATED}
      sections={SECTIONS}
    />
  );
}

function ContactEmail() {
  const { email } = useContact();
  return <a href={`mailto:${email}`}>{email}</a>;
}
