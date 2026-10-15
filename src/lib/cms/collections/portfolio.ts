import { PORTFOLIO, type PortfolioItem } from "@/lib/portfolio";
import type { CollectionDef } from "../types";

export interface CmsProject {
  title: string;
  client: string;
  category: string;
  description: string;
  year: number;
  liveUrl: string;
  image: string;
  tags: string[];
  featured: boolean;
  role: string;
  overview: string;
  challenge: string;
  approach: string[];
  features: { title: string; note: string }[];
}

export const PROJECT_CATEGORY_OPTIONS = [
  "E-commerce",
  "Education",
  "Art Studio",
  "Portfolio",
  "Agency",
  "Web App",
  "Landing Page",
  "Business",
  "Other",
];

export const portfolioCollection: CollectionDef<CmsProject> = {
  kind: "collection",
  key: "portfolio",
  label: "Portfolio",
  singular: "Project",
  description: "Client projects on /portfolio, the homepage, About page and service pages.",
  icon: "briefcase",
  titleField: "title",
  subtitleField: "category",
  imageField: "image",
  viewPath: (slug) => `/portfolio/${slug}`,
  fields: [
    { name: "title", label: "Project name", type: "text", required: true, half: true },
    { name: "client", label: "Client", type: "text", half: true },
    {
      name: "category",
      label: "Category",
      type: "select",
      half: true,
      options: PROJECT_CATEGORY_OPTIONS.map((c) => ({ value: c, label: c })),
    },
    { name: "year", label: "Year", type: "number", half: true },
    { name: "description", label: "Short description", type: "textarea", required: true },
    { name: "liveUrl", label: "Live site URL", type: "url" },
    {
      name: "image",
      label: "Screenshot",
      type: "image",
      required: true,
      help: "Website screenshot, about 1600 × 900.",
    },
    { name: "tags", label: "Tags", type: "list" },
    { name: "featured", label: "Show on homepage", type: "boolean" },
    {
      name: "role",
      label: "Our role",
      type: "text",
      help: "Case study — leave the case study fields empty to show a short project page.",
    },
    { name: "overview", label: "Overview", type: "textarea" },
    { name: "challenge", label: "The challenge", type: "textarea" },
    { name: "approach", label: "Our approach (steps)", type: "list" },
    {
      name: "features",
      label: "What we built",
      type: "objects",
      fields: [
        { name: "title", label: "Title", type: "text" },
        { name: "note", label: "Description", type: "text" },
      ],
    },
  ],
  defaults: () =>
    PORTFOLIO.map((p, i) => ({
      slug: p.slug,
      data: {
        title: p.title,
        client: p.client,
        category: p.category,
        description: p.description,
        year: p.year,
        liveUrl: p.liveUrl,
        image: p.image,
        tags: p.tags,
        featured: i < 3,
        role: p.caseStudy?.role ?? "",
        overview: p.caseStudy?.overview ?? "",
        challenge: p.caseStudy?.challenge ?? "",
        approach: p.caseStudy?.approach ?? [],
        features: p.caseStudy?.features ?? [],
      },
    })),
};

/** A project has a full case study when an overview is written. */
export const hasCaseStudy = (p: { overview: string }) => p.overview.trim().length > 0;

const DEFAULT_GRADIENT = "from-orange-500/30 via-amber-500/20 to-red-500/30";

/** Convert a CMS project into the shape the portfolio pages render. */
export function toPortfolioItem(p: CmsProject & { slug: string }): PortfolioItem {
  const builtIn = PORTFOLIO.find((x) => x.slug === p.slug);
  return {
    slug: p.slug,
    title: p.title,
    client: p.client || p.title,
    category: p.category as PortfolioItem["category"],
    description: p.description,
    tags: p.tags,
    year: p.year || new Date().getFullYear(),
    liveUrl: p.liveUrl,
    image: p.image,
    gradient: builtIn?.gradient ?? DEFAULT_GRADIENT,
    featured: p.featured,
    caseStudy: hasCaseStudy(p)
      ? {
          overview: p.overview,
          challenge: p.challenge,
          approach: p.approach,
          features: p.features.filter((f) => f.title || f.note),
          role: p.role,
        }
      : undefined,
  };
}
