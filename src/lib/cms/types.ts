// Schema-driven content model for the admin CMS.
// Every editable thing on the site is described by a Field list; the admin editor renders
// forms from it and the public site normalises stored JSON against it (with safe fallbacks).

export type FieldType =
  | "text"
  | "textarea"
  | "markdown"
  | "number"
  | "boolean"
  | "select"
  | "list" // string[]
  | "image" // URL (uploaded to the media bucket or pasted)
  | "icon" // lucide icon key from ICONS
  | "url"
  | "email"
  | "objects"; // array of small objects described by `fields`

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  options?: { value: string; label: string }[]; // select
  fields?: Field[]; // objects
  /** Half-width in the editor grid. */
  half?: boolean;
}

export type CmsData = Record<string, unknown>;

export interface CmsItem<T = CmsData> {
  slug: string;
  sortOrder: number;
  published: boolean;
  data: T;
}

/** A list of items (products, services …) stored as rows of one collection. */
export interface CollectionDef<T = CmsData> {
  kind: "collection";
  key: string; // value of cms_entries.collection
  label: string; // plural, e.g. "Products"
  singular: string; // e.g. "Product"
  description: string;
  icon?: string; // key from ICONS, shown in the admin sidebar
  titleField: string;
  subtitleField?: string;
  imageField?: string;
  /** Set false for content backed by code (e.g. tools) where admins can't add or delete items. */
  allowCreate?: boolean;
  allowDelete?: boolean;
  /** Public URL of an item, for "View on site" links. */
  viewPath?: (slug: string) => string;
  fields: Field[];
  /** Current built-in content — shown on the site until the collection has rows in the database. */
  defaults: () => { slug: string; data: T }[];
}

/** A single block of settings (contact info, homepage hero …) stored as one row. */
export interface SettingsDef<T = CmsData> {
  kind: "settings";
  key: string; // slug inside the "settings" collection
  label: string;
  description: string;
  fields: Field[];
  defaults: () => T;
}

export const SETTINGS_COLLECTION = "settings";

export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function normalizeValue(field: Field, value: unknown, fallback: unknown): unknown {
  switch (field.type) {
    case "number": {
      const n = typeof value === "number" ? value : Number(value);
      return Number.isFinite(n) && value !== "" && value !== null ? n : (fallback ?? 0);
    }
    case "boolean":
      return typeof value === "boolean" ? value : (fallback ?? false);
    case "list":
      return Array.isArray(value)
        ? value.filter((v) => typeof v === "string" && v.trim() !== "").map(String)
        : (fallback ?? []);
    case "objects":
      return Array.isArray(value)
        ? value
            .filter((v) => v && typeof v === "object")
            .map((v) => normalize(field.fields ?? [], v as CmsData, {}))
        : (fallback ?? []);
    case "select":
      if (typeof value === "string" && (field.options ?? []).some((o) => o.value === value))
        return value;
      return fallback ?? field.options?.[0]?.value ?? "";
    default:
      return typeof value === "string" ? value : (fallback ?? "");
  }
}

/**
 * Coerce stored JSON into the shape described by `fields`.
 * Missing or invalid values fall back to `fallback` so the site never renders broken data.
 */
export function normalize<T = CmsData>(
  fields: Field[],
  raw: CmsData | null | undefined,
  fallback: CmsData = {},
): T {
  const out: CmsData = { ...fallback };
  for (const f of fields) {
    out[f.name] = normalizeValue(f, raw?.[f.name], fallback[f.name]);
  }
  return out as T;
}

/** Validation used by the admin editor before saving. Returns an error message or null. */
export function validate(fields: Field[], data: CmsData): string | null {
  for (const f of fields) {
    const v = data[f.name];
    if (f.required) {
      const empty =
        v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
      if (empty) return `${f.label} is required`;
    }
    if (f.type === "email" && typeof v === "string" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      return `${f.label} must be a valid email`;
    }
    if (
      (f.type === "url" || f.type === "image") &&
      typeof v === "string" &&
      v &&
      !/^(https?:\/\/|\/)/.test(v)
    ) {
      return `${f.label} must start with https:// or /`;
    }
  }
  return null;
}
