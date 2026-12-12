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
  const knownCities = [
    request?.deliveryLocation.city,
    ...(request?.stores ?? []).flatMap((store) =>
      store.location.cities ?? [],
    ),
  ].filter((city): city is { uid: string; name: string } => Boolean(city));
  const matchingCity = knownCities.find((city) =>
    parts.some(
      (part) =>
        part.toLowerCase() === city.name.toLowerCase() ||
        part.toLowerCase() === city.uid.toLowerCase(),
    ),
  );

  return matchingCity?.name ?? parts[parts.length - 1] ?? location.trim();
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
