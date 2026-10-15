import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import { CMS_QUERY_KEY } from "./query";
import { SETTINGS_COLLECTION, type CmsData, type CollectionDef, type SettingsDef } from "./types";

// Admin-side CMS operations (run in the browser with the admin's session; RLS enforces access).

export type CmsEntry = Database["public"]["Tables"]["cms_entries"]["Row"];

export const cmsKey = (collection: string) => ["admin", "cms", collection] as const;

/** True when the CMS table hasn't been created yet (setup SQL not run). */
export function isMissingTable(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    (/cms_entries/.test(error.message ?? "") &&
      /(does not exist|schema cache)/i.test(error.message ?? ""))
  );
}

/** React Query retry policy: don't retry when the CMS simply isn't set up yet. */
export const cmsRetry = (count: number, error: unknown) =>
  !(error instanceof CmsSetupError) && count < 2;

/** Whether the CMS migration has been run (the cms_entries table exists). */
export async function cmsIsSetUp() {
  // A normal (non-HEAD) request so a missing table comes back with a proper error body.
  const { error } = await supabase.from("cms_entries").select("id").limit(1);
  return !isMissingTable(error);
}

export class CmsSetupError extends Error {
  constructor() {
    super("The CMS table doesn't exist yet. Run the CMS setup SQL in Supabase first.");
  }
}

function check(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (isMissingTable(error)) throw new CmsSetupError();
  throw new Error(error.message);
}

export async function listEntries(collection: string): Promise<CmsEntry[]> {
  const { data, error } = await supabase
    .from("cms_entries")
    .select("*")
    .eq("collection", collection)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  check(error);
  return data ?? [];
}

export async function saveEntry(entry: {
  id?: string;
  collection: string;
  slug: string;
  data: CmsData;
  published?: boolean;
  sort_order?: number;
}) {
  const payload = {
    collection: entry.collection,
    slug: entry.slug,
    data: entry.data as Json,
    ...(entry.published !== undefined && { published: entry.published }),
    ...(entry.sort_order !== undefined && { sort_order: entry.sort_order }),
  };
  const res = entry.id
    ? await supabase.from("cms_entries").update(payload).eq("id", entry.id).select().single()
    : await supabase.from("cms_entries").insert(payload).select().single();
  if (res.error?.code === "23505")
    throw new Error(`Another item already uses the slug "${entry.slug}".`);
  check(res.error);
  return res.data as CmsEntry;
}

export async function deleteEntry(id: string) {
  const { error } = await supabase.from("cms_entries").delete().eq("id", id);
  check(error);
}

export async function setPublished(id: string, published: boolean) {
  const { error } = await supabase.from("cms_entries").update({ published }).eq("id", id);
  check(error);
}

/** Persist a new order (index = sort_order). */
export async function reorderEntries(ids: string[]) {
  const results = await Promise.all(
    ids.map((id, i) => supabase.from("cms_entries").update({ sort_order: i }).eq("id", id)),
  );
  check(results.find((r) => r.error)?.error ?? null);
}

/** Copy the site's built-in content into an empty collection so it can be edited. */
export async function importDefaults(def: CollectionDef) {
  const rows = def.defaults().map((d, i) => ({
    collection: def.key,
    slug: d.slug,
    data: d.data as Json,
    sort_order: i,
    published: true,
  }));
  if (!rows.length) return 0;
  const { error } = await supabase
    .from("cms_entries")
    .upsert(rows, { onConflict: "collection,slug", ignoreDuplicates: true });
  check(error);
  return rows.length;
}

export async function loadSettings(def: SettingsDef): Promise<CmsEntry | null> {
  const { data, error } = await supabase
    .from("cms_entries")
    .select("*")
    .eq("collection", SETTINGS_COLLECTION)
    .eq("slug", def.key)
    .maybeSingle();
  check(error);
  return data;
}

export async function saveSettings(def: SettingsDef, data: CmsData) {
  const { error } = await supabase
    .from("cms_entries")
    .upsert(
      { collection: SETTINGS_COLLECTION, slug: def.key, data: data as Json, published: true },
      { onConflict: "collection,slug" },
    );
  check(error);
}

// ---------------------------------------------------------------- media uploads

export const MEDIA_BUCKET = "media";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
];

/** Upload an image to the public media bucket and return its public URL. */
export async function uploadImage(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type))
    throw new Error("Only JPG, PNG, WebP, AVIF, GIF or SVG images.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Image must be 5 MB or smaller.");
  const ext = (file.name.split(".").pop() || "img").toLowerCase().replace(/[^a-z0-9]/g, "");
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "image";
  const now = new Date();
  const path = `uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${crypto.randomUUID().slice(0, 8)}-${base}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    if (/bucket not found/i.test(error.message)) throw new CmsSetupError();
    throw new Error(error.message);
  }
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** After an admin edit: drop the cached public content and re-run route loaders. */
export async function refreshPublicContent(
  qc: { removeQueries: (f: { queryKey: readonly unknown[] }) => void },
  router: { invalidate: () => Promise<void> },
) {
  qc.removeQueries({ queryKey: CMS_QUERY_KEY });
  await router.invalidate();
}
