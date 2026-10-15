import { SERVICES } from "@/lib/services";
import { ICONS } from "../icons";
import type { CollectionDef } from "../types";

export interface CmsService {
  title: string;
  description: string;
  category: string;
  icon: string;
  color: string;
  badge: string;
  startingPrice: number;
  duration: string;
  featured: boolean;
  features: string[];
  overview: string;
  deliverables: string[];
  idealFor: string[];
  faq: { q: string; a: string }[];
  relatedProjects: string[];
}

export const SERVICE_CATEGORY_OPTIONS = ["Development", "Design", "Marketing", "Support"];

// Card accent gradients (kept as literal class names so Tailwind generates them).
export const SERVICE_COLORS = [
  { value: "from-orange-500/25 to-amber-500/10", label: "Orange" },
  { value: "from-sky-500/25 to-blue-500/10", label: "Blue" },
  { value: "from-emerald-500/25 to-teal-500/10", label: "Green" },
  { value: "from-fuchsia-500/25 to-rose-500/10", label: "Pink" },
  { value: "from-violet-500/25 to-indigo-500/10", label: "Violet" },
  { value: "from-amber-500/25 to-yellow-500/10", label: "Yellow" },
  { value: "from-rose-500/25 to-pink-500/10", label: "Rose" },
  { value: "from-orange-400/25 to-red-500/10", label: "Red" },
];

const iconKeyOf = (icon: unknown) =>
  Object.entries(ICONS).find(([, v]) => v === icon)?.[0] ?? "sparkles";

export const servicesCollection: CollectionDef<CmsService> = {
  kind: "collection",
  key: "services",
  label: "Services",
  singular: "Service",
  description: "Services shown on /services, the homepage and search.",
  icon: "briefcase",
  titleField: "title",
  subtitleField: "category",
  viewPath: (slug) => `/services/${slug}`,
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "description", label: "Short description", type: "textarea", required: true },
    {
      name: "category",
      label: "Category",
      type: "select",
      half: true,
      options: SERVICE_CATEGORY_OPTIONS.map((c) => ({ value: c, label: c })),
    },
    { name: "badge", label: "Badge", type: "text", half: true, placeholder: "Popular, Fast, New…" },
    {
      name: "startingPrice",
      label: "Starting price (৳)",
      type: "number",
      required: true,
      half: true,
    },
    {
      name: "duration",
      label: "Duration",
      type: "text",
      half: true,
      placeholder: "1–2 weeks, Monthly…",
    },
    { name: "icon", label: "Icon", type: "icon", half: true },
    { name: "color", label: "Card colour", type: "select", half: true, options: SERVICE_COLORS },
    { name: "featured", label: "Show on homepage", type: "boolean" },
    { name: "features", label: "Key features (cards)", type: "list" },
    {
      name: "overview",
      label: "Overview",
      type: "textarea",
      help: "Shown at the top of the service page.",
    },
    { name: "deliverables", label: "What you get", type: "list" },
    { name: "idealFor", label: "Ideal for", type: "list" },
    {
      name: "faq",
      label: "FAQ",
      type: "objects",
      fields: [
        { name: "q", label: "Question", type: "text" },
        { name: "a", label: "Answer", type: "textarea" },
      ],
    },
    {
      name: "relatedProjects",
      label: "Related portfolio projects",
      type: "list",
      help: "Portfolio slugs, e.g. nuqtah-naturals. Leave empty to show recent work.",
    },
  ],
  defaults: () =>
    SERVICES.map((s, i) => ({
      slug: s.slug,
      data: {
        title: s.title,
        description: s.description,
        category: s.category,
        icon: iconKeyOf(s.icon),
        color: s.color,
        badge: s.badge ?? "",
        startingPrice: s.startingPrice,
        duration: s.duration,
        featured: i < 6,
        features: s.features,
        overview: s.overview,
        deliverables: s.deliverables,
        idealFor: s.idealFor,
        faq: s.faq,
        relatedProjects: s.relatedProjects,
      },
    })),
};
