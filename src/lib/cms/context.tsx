import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { CmsSnapshot } from "./cms.functions";
import { normalize, SETTINGS_COLLECTION, type CollectionDef, type SettingsDef } from "./types";
import { contactSettings, type ContactSettings } from "./settings";
import { productsCollection, type CmsProduct } from "./collections/products";
import { servicesCollection, type CmsService } from "./collections/services";
import { portfolioCollection, toPortfolioItem } from "./collections/portfolio";
import type { PortfolioItem } from "@/lib/portfolio";
import {
  pricingAddonsCollection,
  pricingTiersCollection,
  type CmsPricingAddon,
  type CmsPricingTier,
} from "./collections/pricing";
import { faqsCollection, type CmsFaq } from "./collections/faqs";
import { TEXT_SETTINGS, textOverrides, type TextOverrides } from "./text";
import {
  mergeTools,
  toolsCollection,
  type CmsTool as CmsToolData,
  type ResolvedTool,
} from "./collections/tools";
import { LEGAL_SETTINGS, type LegalPageKey, type LegalSettings } from "./legal";
import {
  aboutSettings,
  estimatorSettings,
  type AboutSettings,
  type EstimatorSettings,
} from "./pages";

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

export type WithSlug<T> = T & { slug: string };

export interface CmsContent {
  contact: ContactSettings;
  products: WithSlug<CmsProduct>[];
  services: WithSlug<CmsService>[];
  portfolio: PortfolioItem[];
  pricingTiers: WithSlug<CmsPricingTier>[];
  pricingAddons: WithSlug<CmsPricingAddon>[];
  faqs: WithSlug<CmsFaq>[];
  text: TextOverrides;
  about: AboutSettings;
  estimator: EstimatorSettings;
  legal: Record<LegalPageKey, LegalSettings>;
  tools: ResolvedTool[];
}

export function resolveCms(snapshot: CmsSnapshot): CmsContent {
  return {
    contact: resolveSettings(contactSettings, snapshot),
    products: resolveCollection(productsCollection, snapshot),
    services: resolveCollection(servicesCollection, snapshot),
    portfolio: resolveCollection(portfolioCollection, snapshot).map(toPortfolioItem),
    pricingTiers: resolveCollection(pricingTiersCollection, snapshot),
    pricingAddons: resolveCollection(pricingAddonsCollection, snapshot),
    faqs: resolveCollection(faqsCollection, snapshot),
    text: textOverrides(TEXT_SETTINGS.map((d) => resolveSettings(d, snapshot))),
    about: resolveSettings(aboutSettings, snapshot),
    estimator: resolveSettings(estimatorSettings, snapshot),
    legal: Object.fromEntries(
      LEGAL_SETTINGS.map((d) => [d.page, resolveSettings(d, snapshot)]),
    ) as Record<LegalPageKey, LegalSettings>,
    tools: mergeTools(
      snapshot.rows[toolsCollection.key]?.length
        ? snapshot.rows[toolsCollection.key].map((r) => ({
            ...normalize<CmsToolData>(toolsCollection.fields, r.data),
            slug: r.slug,
          }))
        : null,
    ),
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

/**
 * Resolve CMS content outside React (route head/loader): the root route's loader data is the
 * snapshot, available as the first route match.
 */
export function cmsFromMatches(matches: readonly { loaderData?: unknown }[]): CmsContent {
  const snapshot = matches[0]?.loaderData as CmsSnapshot | undefined;
  return resolveCms(snapshot?.rows ? snapshot : EMPTY_SNAPSHOT);
}

export function cmsFromSnapshot(snapshot: CmsSnapshot | undefined): CmsContent {
  return resolveCms(snapshot?.rows ? snapshot : EMPTY_SNAPSHOT);
}
