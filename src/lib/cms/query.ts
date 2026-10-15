import { queryOptions } from "@tanstack/react-query";
import { loadCmsSnapshot, type CmsSnapshot } from "./cms.functions";

export const CMS_QUERY_KEY = ["cms", "snapshot"] as const;

const EMPTY: CmsSnapshot = { ok: false, rows: {} };

/**
 * Shared query for all published CMS content. The root loader and page loaders both use it,
 * so a page load makes one request; admins clear it after saving (see refreshPublicContent).
 */
export const cmsQueryOptions = queryOptions({
  queryKey: CMS_QUERY_KEY,
  queryFn: async (): Promise<CmsSnapshot> => {
    try {
      return await loadCmsSnapshot();
    } catch {
      return EMPTY;
    }
  },
  staleTime: 60_000,
});
