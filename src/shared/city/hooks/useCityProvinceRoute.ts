import { useCities } from "./useCities";
import type { City } from "../types/city";

export function formatCityProvinceLocation(
  location: string | null | undefined,
  cities: readonly City[],
) {
  if (typeof location !== "string" || !location.trim()) {
    return "Location unavailable";
  }

  const parts = location
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  const city = cities.find((candidate) =>
    parts.includes(candidate.name.trim().toLowerCase()) ||
    parts.includes(candidate.uid.trim().toLowerCase()),
  );
  if (!city) {
    return location.trim().toLowerCase().startsWith("city_")
      ? "Location unavailable"
      : location;
  }

  const province =
    typeof city.province === "string" ? city.province : city.province?.name;
  return province ? `${city.name}, ${province}` : location;
}

export function useCityProvinceRoute(
  origin: string | null | undefined,
  destination: string | null | undefined,
) {
  const { cities } = useCities();

  return {
    origin: formatCityProvinceLocation(origin, cities),
    destination: formatCityProvinceLocation(destination, cities),
  };
}
