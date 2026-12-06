import type { City, Province } from './types/store';

const maximumCityNames = 3;

export function formatStoreCoverage(location: {
  cities?: readonly City[];
  provinces?: readonly Province[];
} | null | undefined): string {
  if (!location) return '';

  const provinces = (location.provinces ?? [])
    .map((province) => province.name.trim())
    .filter(Boolean)
    .map((name) => `${name} (all)`);
  const cities = (location.cities ?? [])
    .map((city) => city.name.trim())
    .filter(Boolean);
  const cityLabel =
    cities.length > maximumCityNames ? `${cities.length} cities` : cities.join(', ');

  return [...provinces, cityLabel].filter(Boolean).join(', ');
}
