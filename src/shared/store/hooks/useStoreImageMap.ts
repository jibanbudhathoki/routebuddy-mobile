import { useMemo } from "react";

import { useStores } from "./useStores";

export interface StoreImageMap {
  byUid: ReadonlyMap<string, string | null>;
  byName: ReadonlyMap<string, string>;
}

export function useStoreImageMap() {
  const { stores } = useStores({ limit: 100 });

  return useMemo(() => {
    const byUid = new Map<string, string | null>();
    const byName = new Map<string, string>();
    for (const store of stores) {
      byUid.set(store.uid, store.image);
      const nameKey = normalizeStoreName(store.name);
      if (store.image && nameKey) {
        byName.set(nameKey, store.image);
      }
    }
    return { byUid, byName };
  }, [stores]);
}

export function normalizeStoreName(name: string) {
  return name.trim().toLowerCase();
}
