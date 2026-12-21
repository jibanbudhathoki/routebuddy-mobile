import { useQuery } from '@tanstack/react-query';

import { storeService } from '../services/store.service';
import type { GetStoresParams } from '../types/store';

const referenceDataStaleTime = 5 * 60 * 1000;
const referenceDataGcTime = 30 * 60 * 1000;

function normalizeStoreParams(params?: GetStoresParams): GetStoresParams {
  return {
    sortOrder: params?.sortOrder,
    sortBy: params?.sortBy,
    type: params?.type,
    provinceUid: params?.provinceUid,
    cityUid: params?.cityUid,
    search: params?.search,
    page: params?.page,
    limit: params?.limit,
  };
}

async function getStoresForPicker(params: GetStoresParams) {
  const firstPage = await storeService.getStores({
    ...params,
    page: params.page ?? 1,
  });
  if (params.page !== undefined || firstPage.data.length >= firstPage.total) {
    return firstPage.data;
  }

  const pageSize = firstPage.limit || firstPage.data.length || params.limit;
  if (!pageSize || pageSize < 1) {
    throw new Error("The stores response did not include a valid page size.");
  }

  const currentPage = firstPage.page || 1;
  const totalPages = Math.ceil(firstPage.total / pageSize);
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, totalPages - currentPage) },
      (_, index) =>
        storeService.getStores({
          ...params,
          page: currentPage + index + 1,
          limit: pageSize,
        }),
    ),
  );
  const stores = [firstPage, ...remainingPages].flatMap(
    (response) => response.data,
  );

  return [...new Map(stores.map((store) => [store.uid, store])).values()];
}

export const storeKeys = {
  all: ['stores'] as const,
  list: (params?: GetStoresParams) =>
    [...storeKeys.all, normalizeStoreParams(params)] as const,
};

export function useStores(params?: GetStoresParams) {
  const normalizedParams = normalizeStoreParams(params);
  const query = useQuery({
    queryKey: storeKeys.list(normalizedParams),
    queryFn: () => getStoresForPicker(normalizedParams),
    staleTime: referenceDataStaleTime,
    gcTime: referenceDataGcTime,
  });

  return {
    stores: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}
