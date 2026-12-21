import { useQuery } from "@tanstack/react-query";

import { locationService } from "../services/location.service";

export function useProvince(uid: string) {
  const query = useQuery({
    queryKey: ["provinces", "details", uid],
    queryFn: () => locationService.getProvince(uid),
    enabled: Boolean(uid),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  return {
    province: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}
