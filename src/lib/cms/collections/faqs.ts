import { FAQ_GROUPS, HOME_FAQS } from "@/lib/content/faq";
import { PRICING_FAQ } from "@/lib/content/pricing";
import { slugify, type CollectionDef } from "../types";

export interface CmsFaq {
  question: string;
  answer: string;
  placement: "faq" | "home" | "pricing";
  category: string;
}

export const FAQ_PLACEMENTS = [
  { value: "faq", label: "FAQ page" },
  { value: "home", label: "Homepage" },
  { value: "pricing", label: "Pricing page" },
];

export const faqsCollection: CollectionDef<CmsFaq> = {
  kind: "collection",
  key: "faqs",
  label: "FAQs",
  singular: "Question",
  description: "Questions on the FAQ page, the homepage and the pricing page.",
  icon: "message-circle",
  titleField: "question",
  subtitleField: "category",
  fields: [
    { name: "question", label: "Question", type: "text", required: true },
    { name: "answer", label: "Answer", type: "textarea", required: true },
    { name: "placement", label: "Show on", type: "select", half: true, options: FAQ_PLACEMENTS },
    {
      name: "category",
      label: "Category",
      type: "text",
      half: true,
      help: "Groups questions, e.g. General, Products, Tools (homepage: Services, Pricing, Tools).",
    },
  ],
  defaults: () => {
    const items: { slug: string; data: CmsFaq }[] = [];
    const add = (placement: CmsFaq["placement"], category: string, q: string, a: string) =>
      items.push({
        slug: `${placement}-${slugify(q).slice(0, 60)}`,
        data: { question: q, answer: a, placement, category },
      });
    for (const g of FAQ_GROUPS) for (const it of g.items) add("faq", g.category, it.q, it.a);
    for (const it of HOME_FAQS) add("home", it.category, it.q, it.a);
    for (const it of PRICING_FAQ) add("pricing", "Pricing", it.q, it.a);
    return items;
  },
};

/** Group FAQs for one placement by category, keeping the admin's order. */
export function groupFaqs(faqs: CmsFaq[], placement: CmsFaq["placement"]) {
  const groups: { category: string; items: { q: string; a: string }[] }[] = [];
  for (const f of faqs) {
    if (f.placement !== placement) continue;
    const category = f.category.trim() || "General";
    let g = groups.find((x) => x.category === category);
    if (!g) groups.push((g = { category, items: [] }));
    g.items.push({ q: f.question, a: f.answer });
  }
  return groups;
}
