import { useInfiniteQuery } from "@tanstack/react-query";
import type { ListAllRequestsParams } from "../types/request";
import { listAllRequests } from "../services/request.service";

const PAGE_SIZE = 20;

export function useListAllRequests({
  enabled = true,
  ...filters
}: Omit<ListAllRequestsParams, "page" | "limit"> & {
  enabled?: boolean;
} = {}) {
  const queryFilters = {
    communityUid: filters.communityUid?.trim() || undefined,
    search: filters.search?.trim() || undefined,
    excludeMine: filters.excludeMine ?? false,
    deliveryCityUid: filters.deliveryCityUid || undefined,
    originCityUid: filters.originCityUid || undefined,
    store: filters.store || undefined,
    neededByStart: filters.neededByStart || undefined,
    neededByEnd: filters.neededByEnd || undefined,
  };

  return useInfiniteQuery({
    queryKey: ["requests", "all", queryFilters],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      listAllRequests({ ...queryFilters, page: pageParam, limit: PAGE_SIZE }),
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
