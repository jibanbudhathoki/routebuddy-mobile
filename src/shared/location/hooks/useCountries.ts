import { useQuery } from '@tanstack/react-query';

import { locationService } from '../services/location.service';

const referenceDataStaleTime = 5 * 60 * 1000;
const referenceDataGcTime = 30 * 60 * 1000;

export const countryKeys = {
  all: ['countries'] as const,
};

export function useCountries(enabled = true) {
  const query = useQuery({
    queryKey: countryKeys.all,
    queryFn: () => locationService.getCountries(),
    enabled,
    staleTime: referenceDataStaleTime,
    gcTime: referenceDataGcTime,
    retry: false,
  });

  return {
    countries: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  };
}
