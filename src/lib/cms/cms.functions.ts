import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type CmsRow = {
  collection: string;
  slug: string;
  data: { [key: string]: Json };
  sort_order: number;
};

/** Raw published CMS rows grouped by collection. `ok: false` means the CMS isn't available. */
export type CmsSnapshot = { ok: boolean; rows: Record<string, CmsRow[]> };

function serverPublicClient() {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Load every published CMS row in one request. Never throws: if the table doesn't exist yet or
 * the request fails, the site falls back to its built-in content.
 */
export const loadCmsSnapshot = createServerFn({ method: "GET" }).handler(
  async (): Promise<CmsSnapshot> => {
    try {
      const supabase = serverPublicClient();
      if (!supabase) return { ok: false, rows: {} };
      // cms_entries isn't in the generated Database types, so the client is used untyped here.
      const { data, error } = await supabase
        .from("cms_entries")
        .select("collection,slug,data,sort_order")
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error || !data) return { ok: false, rows: {} };
      const rows: Record<string, CmsRow[]> = {};
      for (const r of data as CmsRow[]) (rows[r.collection] ??= []).push(r);
      return { ok: true, rows };
    } catch {
      return { ok: false, rows: {} };
    }
  },
);
