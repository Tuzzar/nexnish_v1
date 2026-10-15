import { ADDONS, TIERS } from "@/lib/content/pricing";
import { slugify, type CollectionDef } from "../types";

export interface CmsPricingTier {
  name: string;
  icon: string;
  tagline: string;
  priceOnetime: number;
  priceMonthly: number;
  cta: string;
  highlight: boolean;
  features: string[];
  notIncluded: string[];
}

export interface CmsPricingAddon {
  name: string;
  price: number;
}

export const pricingTiersCollection: CollectionDef<CmsPricingTier> = {
  kind: "collection",
  key: "pricing_tiers",
  label: "Pricing plans",
  singular: "Plan",
  description: "Plans on the /pricing page. Order here = order on the page.",
  icon: "crown",
  titleField: "name",
  subtitleField: "tagline",
  viewPath: () => "/pricing",
  fields: [
    { name: "name", label: "Plan name", type: "text", required: true, half: true },
    { name: "icon", label: "Icon", type: "icon", half: true },
    { name: "tagline", label: "Tagline", type: "textarea" },
    {
      name: "priceOnetime",
      label: "One-time price (৳)",
      type: "number",
      required: true,
      half: true,
    },
    {
      name: "priceMonthly",
      label: "Monthly price (৳)",
      type: "number",
      required: true,
      half: true,
    },
    { name: "cta", label: "Button text", type: "text", half: true, placeholder: "Choose plan" },
    { name: "highlight", label: "Highlight as most popular", type: "boolean" },
    { name: "features", label: "Included", type: "list" },
    { name: "notIncluded", label: "Not included", type: "list" },
  ],
  defaults: () =>
    TIERS.map((t) => ({
      slug: slugify(t.name),
      data: {
        name: t.name,
        icon: t.icon,
        tagline: t.tagline,
        priceOnetime: t.price.onetime,
        priceMonthly: t.price.monthly,
        cta: t.cta,
        highlight: !!t.highlight,
        features: t.features,
        notIncluded: t.notIncluded ?? [],
      },
    })),
};

export const pricingAddonsCollection: CollectionDef<CmsPricingAddon> = {
  kind: "collection",
  key: "pricing_addons",
  label: "Pricing add-ons",
  singular: "Add-on",
  description: "Optional extras listed under the plans on /pricing.",
  icon: "package",
  titleField: "name",
  viewPath: () => "/pricing",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "price", label: "Price (৳)", type: "number", required: true },
  ],
  defaults: () =>
    ADDONS.map((a) => ({ slug: slugify(a.name), data: { name: a.name, price: a.price } })),
};
