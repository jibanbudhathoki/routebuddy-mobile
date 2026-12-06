import { useCities } from "../../../shared/city/hooks/useCities";
import type {
  RequestDetailsResponse,
  SharedRequestDetails,
} from "../types/request";
import {
  formatRequestRouteLocation,
  getRouteCitySearchTerm,
} from "../utils/formatRequestRouteLocation";

export function useRequestRouteLocations(
  request: RequestDetailsResponse | SharedRequestDetails,
  originOverride?: string | null,
  destinationOverride?: string | null,
) {
  const origin =
    originOverride?.trim() ||
    request.origin?.trim() ||
    request.stores?.[0]?.location.cities?.[0]?.name ||
    "Location unavailable";
  const destination =
    destinationOverride?.trim() ||
    request.destination?.trim() ||
    request.deliveryLocation.city.name ||
    "Location unavailable";
  const { cities } = useCities({
    search: getRouteCitySearchTerm(origin, request),
    limit: 20,
  });

  return {
    origin: formatRequestRouteLocation(origin, request, cities),
    destination: formatRequestRouteLocation(destination, request, cities),
  };
}
