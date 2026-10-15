import type { CollectionDef, SettingsDef } from "./types";
import { contactSettings } from "./settings";
import { TEXT_SETTINGS } from "./text";
import { aboutSettings, estimatorSettings } from "./pages";
import { LEGAL_SETTINGS } from "./legal";
import { productsCollection } from "./collections/products";
import { servicesCollection } from "./collections/services";
import { portfolioCollection } from "./collections/portfolio";
import { pricingAddonsCollection, pricingTiersCollection } from "./collections/pricing";
import { faqsCollection } from "./collections/faqs";
import { toolsCollection } from "./collections/tools";

// Everything the admin can edit. Add a definition here and it appears in the admin automatically.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SETTINGS_DEFS: SettingsDef<any>[] = [
  contactSettings,
  ...TEXT_SETTINGS,
  aboutSettings,
  estimatorSettings,
  ...LEGAL_SETTINGS,
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const COLLECTION_DEFS: CollectionDef<any>[] = [
  productsCollection,
  servicesCollection,
  portfolioCollection,
  pricingTiersCollection,
  pricingAddonsCollection,
  faqsCollection,
  toolsCollection,
];

export function getCollectionDef(key: string) {
  return COLLECTION_DEFS.find((d) => d.key === key);
}
