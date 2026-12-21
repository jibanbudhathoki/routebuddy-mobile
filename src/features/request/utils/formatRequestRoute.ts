import { formatCountryCity } from "../../../shared/address/formatCountryCity";
import { formatStoreCoverage } from "../../../shared/store/formatStoreCoverage";
import type { RequestDetailsResponse } from "../types/request";

export function formatRequestOrigin(request: RequestDetailsResponse) {
  const firstStore = request.stores?.[0];
  const country = firstStore?.location.country?.name;
  const city =
    request.origin?.trim() || firstStore?.location.cities?.[0]?.name;

  return (
    formatCountryCity(country, city) ||
    (firstStore ? formatStoreCoverage(firstStore.location) : "") ||
    "Location unavailable"
  );
}

export function formatRequestDestination(request: RequestDetailsResponse) {
  return (
    formatCountryCity(
      request.deliveryLocation.country?.name,
      request.deliveryLocation.city?.name,
    ) ||
    request.destination?.trim() ||
    "Location unavailable"
  );
}
