import { useCities } from "./useCities";
import type { City } from "../types/city";

export function formatCityProvinceLocation(
  location: string,
  cities: readonly City[],
) {
  const parts = location
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  const city = cities.find((candidate) =>
    parts.includes(candidate.name.trim().toLowerCase()),
  );
  if (!city) return location;

  const province =
    typeof city.province === "string" ? city.province : city.province?.name;
  return province ? `${city.name}, ${province}` : location;
}

export function useCityProvinceRoute(origin: string, destination: string) {
  const { cities } = useCities();

  return {
    origin: formatCityProvinceLocation(origin, cities),
    destination: formatCityProvinceLocation(destination, cities),
  };
}
