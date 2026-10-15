import type { CollectionDef, SettingsDef } from "./types";
import { contactSettings } from "./settings";
import { productsCollection } from "./collections/products";
import { servicesCollection } from "./collections/services";

// Everything the admin can edit. Add a definition here and it appears in the admin automatically.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const SETTINGS_DEFS: SettingsDef<any>[] = [contactSettings];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const COLLECTION_DEFS: CollectionDef<any>[] = [productsCollection, servicesCollection];

export function getCollectionDef(key: string) {
  return COLLECTION_DEFS.find((d) => d.key === key);
}
