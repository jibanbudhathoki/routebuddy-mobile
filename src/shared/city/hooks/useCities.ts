import { useQuery } from '@tanstack/react-query';

import { cityService } from '../services/city.service';
import type { GetCitiesParams } from '../types/city';

const referenceDataStaleTime = 5 * 60 * 1000;
const referenceDataGcTime = 30 * 60 * 1000;

function normalizeCityParams(params?: GetCitiesParams): GetCitiesParams {
  return {
    provinceUid: params?.provinceUid,
    search: params?.search,
    page: params?.page,
    limit: params?.limit ?? (params?.page === undefined ? 100 : undefined),
  };
}

async function getCitiesForPicker(params: GetCitiesParams) {
  const firstPage = await cityService.getCities({
    ...params,
    page: params.page ?? 1,
  });
  if (params.page !== undefined || firstPage.data.length >= firstPage.total) {
    return firstPage.data;
  }

  const pageSize = firstPage.limit || firstPage.data.length || params.limit;
  if (!pageSize || pageSize < 1) {
    throw new Error("The cities response did not include a valid page size.");
  }

  const currentPage = firstPage.page || 1;
  const totalPages = Math.ceil(firstPage.total / pageSize);
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, totalPages - currentPage) },
      (_, index) =>
        cityService.getCities({
          ...params,
          page: currentPage + index + 1,
          limit: pageSize,
        }),
    ),
  );
  const cities = [firstPage, ...remainingPages].flatMap(
    (response) => response.data,
  );

  return [...new Map(cities.map((city) => [city.uid, city])).values()];
}

export const cityKeys = {
  all: ['cities'] as const,
  list: (params?: GetCitiesParams) =>
    [...cityKeys.all, 'all-pages', normalizeCityParams(params)] as const,
};

export function useCities(
  params?: GetCitiesParams,
  options?: { enabled?: boolean },
) {
  const normalizedParams = normalizeCityParams(params);
  const query = useQuery({
    queryKey: cityKeys.list(normalizedParams),
    queryFn: () => getCitiesForPicker(normalizedParams),
    enabled: options?.enabled ?? true,
    staleTime: referenceDataStaleTime,
    gcTime: referenceDataGcTime,
  });

  return {
    cities: query.data ?? [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}
