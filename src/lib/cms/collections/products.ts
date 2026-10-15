import { PRODUCTS } from "@/lib/products";
import { getProductCover } from "@/lib/product-covers";
import type { CollectionDef } from "../types";

export interface CmsProduct {
  title: string;
  description: string;
  category: string;
  price: number;
  oldPrice: number;
  badge: string;
  image: string;
  featured: boolean;
  overview: string;
  includes: string[];
  formats: string[];
  idealFor: string[];
}

export const PRODUCT_CATEGORY_OPTIONS = [
  "Templates",
  "E-books",
  "Prompts",
  "Scripts",
  "Courses",
  "Other",
];

export const productsCollection: CollectionDef<CmsProduct> = {
  kind: "collection",
  key: "products",
  label: "Products",
  singular: "Product",
  description: "Digital products shown on /products, the homepage and search.",
  icon: "package",
  titleField: "title",
  subtitleField: "category",
  imageField: "image",
  viewPath: (slug) => `/products/${slug}`,
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    {
      name: "description",
      label: "Short description",
      type: "textarea",
      required: true,
      help: "One or two sentences — shown on cards and in search results.",
    },
    {
      name: "category",
      label: "Category",
      type: "select",
      half: true,
      options: PRODUCT_CATEGORY_OPTIONS.map((c) => ({ value: c, label: c })),
    },
    {
      name: "badge",
      label: "Badge",
      type: "text",
      half: true,
      placeholder: "Bestseller, New, Hot…",
    },
    { name: "price", label: "Price (৳)", type: "number", required: true, half: true },
    {
      name: "oldPrice",
      label: "Old price (৳)",
      type: "number",
      half: true,
      help: "Leave 0 for no discount.",
    },
    {
      name: "image",
      label: "Cover image",
      type: "image",
      help: "Landscape image, about 1200 × 900.",
    },
    { name: "featured", label: "Show on homepage", type: "boolean" },
    {
      name: "overview",
      label: "Overview",
      type: "textarea",
      help: "Longer description on the product page.",
    },
    { name: "includes", label: "What's included", type: "list" },
    { name: "formats", label: "Formats", type: "list", half: true },
    { name: "idealFor", label: "Ideal for", type: "list", half: true },
  ],
  defaults: () =>
    PRODUCTS.map((p, i) => ({
      slug: p.slug,
      data: {
        title: p.title,
        description: p.description,
        category: p.category,
        price: p.price,
        oldPrice: p.oldPrice ?? 0,
        badge: p.badge ?? "",
        image: getProductCover(p.slug),
        featured: i < 4,
        overview: p.overview,
        includes: p.includes,
        formats: p.formats,
        idealFor: p.idealFor,
      },
    })),
};

/** Cover image for a product (uploaded image, or the built-in cover for older products). */
export function productImage(p: { slug: string; image?: string }) {
  return p.image || getProductCover(p.slug);
}
