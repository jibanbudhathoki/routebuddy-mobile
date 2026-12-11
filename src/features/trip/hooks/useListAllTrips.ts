import { useInfiniteQuery } from "@tanstack/react-query";
import type { ListAllTripsParams } from "../types/trip";
import { listAllTrips } from "../services/trip.service";

const PAGE_SIZE = 20;

export function useListAllTrips({
  enabled = true,
  ...filters
}: Omit<ListAllTripsParams, "page" | "limit"> & {
  enabled?: boolean;
} = {}) {
  const queryFilters = {
    communityUid: filters.communityUid?.trim() || undefined,
    search: filters.search?.trim() || undefined,
    excludeMine: filters.excludeMine ?? false,
    originCityUid: filters.originCityUid || undefined,
    destinationCityUid: filters.destinationCityUid || undefined,
    store: filters.store || undefined,
    departureAtStart: filters.departureAtStart || undefined,
    departureAtEnd: filters.departureAtEnd || undefined,
  };

  return useInfiniteQuery({
    queryKey: ["trips", "all", queryFilters],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listAllTrips({ ...queryFilters, page: pageParam, limit: PAGE_SIZE }),
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.page + 1;
      if (lastPage.total !== undefined) {
        return lastPage.page * lastPage.limit < lastPage.total
          ? nextPage
          : undefined;
      }
      return lastPage.data.length >= lastPage.limit ? nextPage : undefined;
    },
    enabled,
  });
}
