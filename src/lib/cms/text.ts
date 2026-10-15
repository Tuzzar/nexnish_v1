import { dict, type TKey } from "@/lib/i18n-dict";
import type { Field, SettingsDef } from "./types";

// Site text (the EN/BN strings in src/lib/i18n.tsx) made editable as settings blocks.
// Field names are `${key}__en` / `${key}__bn`; empty values fall back to the built-in text.

type TextGroup = { key: string; label: string; description: string; match: (k: string) => boolean };

const GROUPS: TextGroup[] = [
  {
    key: "text_home",
    label: "Homepage text",
    description: "Hero, section titles and the call-to-action banner (English & Bangla).",
    match: (k) => k.startsWith("hero.") || k.startsWith("section.") || k.startsWith("cta.banner."),
  },
  {
    key: "text_menu",
    label: "Menu & buttons",
    description: "Navigation labels and common button text.",
    match: (k) => k.startsWith("nav.") || (k.startsWith("cta.") && !k.startsWith("cta.banner.")),
  },
  {
    key: "text_pages",
    label: "About, contact & footer text",
    description: "Page headings, contact form labels and footer text.",
    match: (k) => k.startsWith("about.") || k.startsWith("contact.") || k.startsWith("footer."),
  },
];

const KEYS = Object.keys(dict) as TKey[];

function label(k: string) {
  const parts = k.split(".");
  const head = parts[0][0].toUpperCase() + parts[0].slice(1);
  return `${head} · ${parts
    .slice(1)
    .join(" ")
    .replace(/([a-z])([A-Z0-9])/g, "$1 $2")}`;
}

function fieldsFor(keys: TKey[]): Field[] {
  return keys.flatMap((k) => {
    const long = dict[k].en.length > 60 || dict[k].bn.length > 60;
    const type = long ? ("textarea" as const) : ("text" as const);
    return [
      { name: `${k}__en`, label: `${label(k)} (EN)`, type, half: true },
      { name: `${k}__bn`, label: `${label(k)} (বাংলা)`, type, half: true },
    ];
  });
}

export const TEXT_SETTINGS: SettingsDef<Record<string, string>>[] = GROUPS.map((g) => {
  const keys = KEYS.filter((k) => g.match(k));
  return {
    kind: "settings",
    key: g.key,
    label: g.label,
    description: g.description,
    fields: fieldsFor(keys),
    defaults: () =>
      Object.fromEntries(
        keys.flatMap((k) => [
          [`${k}__en`, dict[k].en],
          [`${k}__bn`, dict[k].bn],
        ]),
      ),
  };
});

export type TextOverrides = Partial<Record<TKey, { en: string; bn: string }>>;

/** Merge saved text blocks into one key → {en, bn} map (empty values keep the built-in text). */
export function textOverrides(blocks: Record<string, string>[]): TextOverrides {
  const out: TextOverrides = {};
  for (const block of blocks) {
    for (const k of KEYS) {
      const en = block[`${k}__en`];
      const bn = block[`${k}__bn`];
      if (en === undefined && bn === undefined) continue;
      out[k] = { en: en?.trim() ? en : dict[k].en, bn: bn?.trim() ? bn : dict[k].bn };
    }
  }
  return out;
}
