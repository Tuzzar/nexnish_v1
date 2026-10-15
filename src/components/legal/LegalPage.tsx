import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useCms, useContact } from "@/lib/cms/context";
import type { LegalPageKey } from "@/lib/cms/legal";

export type LegalSection = {
  id: string;
  heading: string;
  body: ReactNode;
};

export const LEGAL_LINKS = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Service" },
  { to: "/refund-policy", label: "Refund Policy" },
] as const;

export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  const { email: CONTACT_EMAIL, phoneDisplay: PHONE_DISPLAY, whatsappLink } = useContact();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </Link>

      <header className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-4 text-muted-foreground">{intro}</p>
        <p className="mt-3 text-xs text-muted-foreground">Last updated: {updated}</p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1 text-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              On this page
            </p>
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {s.heading}
              </a>
            ))}
            <div className="mt-6 border-t border-border pt-4">
              {LEGAL_LINKS.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className="block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:text-foreground"
                  activeProps={{ className: "font-semibold text-primary" }}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </nav>
        </aside>

        <article className="min-w-0 space-y-10">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-xl font-semibold">
                <span className="mr-2 text-primary">{String(i + 1).padStart(2, "0")}.</span>
                {s.heading}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline-offset-2 hover:[&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground">
                {s.body}
              </div>
            </section>
          ))}

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">Questions?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Email us at{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
                {CONTACT_EMAIL}
              </a>{" "}
              or message us on{" "}
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                WhatsApp ({PHONE_DISPLAY})
              </a>
              . We usually reply within one business day.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}

function sectionId(heading: string, used: Set<string>) {
  const base =
    heading
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-") || "section";
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
}

/** Legal page whose text comes from Admin → Settings (Markdown, split into sections by "## "). */
export function LegalMarkdownPage({ page, title }: { page: LegalPageKey; title: string }) {
  const { legal } = useCms();
  const contact = useContact();
  const { updated, intro, body } = legal[page];
  const text = body
    .replace(/\{email\}/g, contact.email)
    .replace(/\{phone\}/g, contact.phoneDisplay);

  const used = new Set<string>();
  const sections: LegalSection[] = [];
  const parts = text.split(/^## +/m);
  parts.forEach((part, i) => {
    if (i === 0 && !part.trim()) return;
    const [first, ...rest] = part.split("\n");
    const heading = i === 0 ? "Overview" : first.trim();
    const content = i === 0 ? part : rest.join("\n");
    sections.push({
      id: sectionId(heading, used),
      heading,
      body: <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>,
    });
  });

  return (
    <LegalPage eyebrow="Legal" title={title} intro={intro} updated={updated} sections={sections} />
  );
}
