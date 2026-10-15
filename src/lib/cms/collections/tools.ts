import { TOOLS, type Tool } from "@/lib/tools";
import { TOOL_CONTENT } from "@/lib/tool-content";
import type { CollectionDef } from "../types";

// Tools are built in code, so admins can't add new ones — only rename, describe, reorder,
// hide them and edit the help content shown under each tool.

export interface CmsTool {
  title: string;
  description: string;
  howTo: string[];
  features: string[];
  faq: { q: string; a: string }[];
}

export const toolsCollection: CollectionDef<CmsTool> = {
  kind: "collection",
  key: "tools",
  label: "Tools",
  singular: "Tool",
  description: "Rename, reorder or hide the free tools and edit the help text under each one.",
  icon: "wrench",
  titleField: "title",
  subtitleField: "description",
  allowCreate: false,
  allowDelete: false,
  viewPath: (slug) => `/tools/${slug}`,
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "description", label: "Short description", type: "textarea", required: true },
    { name: "howTo", label: "How to use (steps)", type: "list" },
    { name: "features", label: "Features", type: "list" },
    {
      name: "faq",
      label: "FAQ",
      type: "objects",
      fields: [
        { name: "q", label: "Question", type: "text" },
        { name: "a", label: "Answer", type: "textarea" },
      ],
    },
  ],
  defaults: () =>
    TOOLS.map((t) => ({
      slug: t.slug,
      data: {
        title: t.title,
        description: t.description,
        howTo: TOOL_CONTENT[t.slug]?.howTo ?? [],
        features: TOOL_CONTENT[t.slug]?.features ?? [],
        faq: TOOL_CONTENT[t.slug]?.faq ?? [],
      },
    })),
};

export type ResolvedTool = Tool & CmsTool;

/**
 * Merge CMS rows with the code-defined tools. Once tools are imported into the CMS, the CMS
 * order applies and tools without a published row are hidden. Unknown slugs are ignored.
 */
export function mergeTools(rows: (CmsTool & { slug: string })[] | null): ResolvedTool[] {
  if (!rows) {
    return toolsCollection
      .defaults()
      .map((d) => ({ ...TOOLS.find((t) => t.slug === d.slug)!, ...d.data }));
  }
  return rows.flatMap((r) => {
    const tool = TOOLS.find((t) => t.slug === r.slug);
    return tool
      ? [
          {
            ...tool,
            ...r,
            title: r.title || tool.title,
            description: r.description || tool.description,
          },
        ]
      : [];
  });
}

/** A tool by slug — the visible (CMS) version, or the built-in one if it's hidden from listings. */
export function findTool(visible: ResolvedTool[], slug: string): ResolvedTool | undefined {
  return visible.find((t) => t.slug === slug) ?? mergeTools(null).find((t) => t.slug === slug);
}
