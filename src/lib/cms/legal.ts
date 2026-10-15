import { LEGAL_DEFAULTS } from "@/lib/content/legal";
import type { SettingsDef } from "./types";

export interface LegalSettings {
  updated: string;
  intro: string;
  body: string;
}

const PAGES = [
  { key: "legal_privacy", page: "privacy", label: "Privacy Policy" },
  { key: "legal_terms", page: "terms", label: "Terms of Service" },
  { key: "legal_refund", page: "refund", label: "Refund Policy" },
] as const;

export type LegalPageKey = (typeof PAGES)[number]["page"];

export const LEGAL_SETTINGS: (SettingsDef<LegalSettings> & { page: LegalPageKey })[] = PAGES.map(
  (p) => ({
    kind: "settings",
    key: p.key,
    page: p.page,
    label: `Legal · ${p.label}`,
    description: `Text of the ${p.label} page.`,
    fields: [
      {
        name: "updated",
        label: "Last updated",
        type: "text",
        half: true,
        placeholder: "October 8, 2026",
      },
      { name: "intro", label: "Intro", type: "textarea" },
      {
        name: "body",
        label: "Page text (Markdown)",
        type: "markdown",
        required: true,
        help: "Start each section with “## Heading”. Use **bold**, - lists and [links](/terms). {email} and {phone} insert your contact details.",
      },
    ],
    defaults: () => ({ ...LEGAL_DEFAULTS[p.page] }),
  }),
);
