import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { CmsSnapshot } from "./cms.functions";
import { normalize, SETTINGS_COLLECTION, type CollectionDef, type SettingsDef } from "./types";
import { contactSettings, type ContactSettings } from "./settings";

export const EMPTY_SNAPSHOT: CmsSnapshot = { ok: false, rows: {} };

/** Settings block from the database, or its built-in default. */
export function resolveSettings<T>(def: SettingsDef<T>, snapshot: CmsSnapshot): T {
  const row = snapshot.rows[SETTINGS_COLLECTION]?.find((r) => r.slug === def.key);
  const defaults = def.defaults() as Record<string, unknown>;
  return normalize<T>(def.fields, row?.data, defaults);
}

/** Collection items from the database; built-in defaults until the collection has published rows. */
export function resolveCollection<T>(
  def: CollectionDef<T>,
  snapshot: CmsSnapshot,
): (T & { slug: string })[] {
  const rows = snapshot.rows[def.key];
  if (!rows?.length) return def.defaults().map((d) => ({ ...d.data, slug: d.slug }));
  return rows.map((r) => ({ ...normalize<T>(def.fields, r.data), slug: r.slug }));
}

export interface CmsContent {
  contact: ContactSettings;
}

export function resolveCms(snapshot: CmsSnapshot): CmsContent {
  return {
    contact: resolveSettings(contactSettings, snapshot),
  };
}

const CmsContext = createContext<CmsContent>(resolveCms(EMPTY_SNAPSHOT));

export function CmsProvider({
  snapshot,
  children,
}: {
  snapshot: CmsSnapshot | undefined;
  children: ReactNode;
}) {
  const value = useMemo(() => resolveCms(snapshot ?? EMPTY_SNAPSHOT), [snapshot]);
  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  return useContext(CmsContext);
}

/** Contact details plus helpers for WhatsApp / phone links. */
export function useContact() {
  const { contact } = useCms();
  return useMemo(() => {
    const wa = contact.whatsapp.replace(/\D/g, "");
    return {
      ...contact,
      phoneTel: `+${wa}`,
      whatsappLink: (text?: string) =>
        text ? `https://wa.me/${wa}?text=${encodeURIComponent(text)}` : `https://wa.me/${wa}`,
    };
  }, [contact]);
}
