import { skipToken, useQuery } from "@tanstack/react-query";
import { getPublicProfile } from "../services/publicProfile.service";
import type { ProfileTarget } from "../validations/publicProfile";

export function usePublicProfile(target?: ProfileTarget) {
  return useQuery({
    queryKey: ["publicProfile", target?.uid, target?.role],
    queryFn: target ? ({ signal }) => getPublicProfile(target, signal) : skipToken,
    staleTime: 60_000,
    retry: false,
    gcTime: 0,
  });
}
