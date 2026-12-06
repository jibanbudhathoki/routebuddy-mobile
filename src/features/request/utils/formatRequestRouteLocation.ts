import type { City } from "../../../shared/city/types/city";
import type {
  RequestDetailsResponse,
  SharedRequestDetails,
} from "../types/request";

export function getRouteCitySearchTerm(
  location: string,
  request?: RequestDetailsResponse | SharedRequestDetails,
) {
  const parts = location
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const knownCities = new Set([
    request?.deliveryLocation.city.name,
    ...(request?.stores ?? []).flatMap((store) =>
      (store.location.cities ?? []).map((city) => city.name),
    ),
  ].map((city) => city?.toLowerCase()));
  const matchingCity = parts.find((part) =>
    knownCities.has(part.toLowerCase()),
  );

  return matchingCity ?? parts[parts.length - 1] ?? location.trim();
}

export function formatRequestRouteLocation(
  name: string,
  request: RequestDetailsResponse | SharedRequestDetails,
  cities: City[] = [],
) {
  const targetName = getRouteCitySearchTerm(name, request).toLowerCase();
  const deliveryLocation = request.deliveryLocation;

  if (deliveryLocation.city.name.toLowerCase() === targetName) {
    return formatCityProvince(
      deliveryLocation.city.name,
      deliveryLocation.province?.name,
    );
  }

  const storeLocation = request.stores?.find((store) =>
    store.location.cities?.some(
      (city) => city.name.toLowerCase() === targetName,
    ),
  )?.location;
  const storeCity = storeLocation?.cities?.find(
    (city) => city.name.toLowerCase() === targetName,
  );
  const directoryCity = cities.find(
    (city) => city.name.toLowerCase() === targetName,
  );

  if (!storeCity && !directoryCity) return name;

  const province = directoryCity?.province
    ? typeof directoryCity.province === "string"
      ? directoryCity.province
      : directoryCity.province.name
    : storeLocation?.provinces?.[0]?.name;

  return formatCityProvince(storeCity?.name ?? directoryCity?.name, province);
}

function formatCityProvince(city?: string, province?: string) {
  return [city, province].filter(Boolean).join(", ");
}
