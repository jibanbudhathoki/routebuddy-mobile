export function formatCountryCity(
  countryValue?: string | null,
  cityValue?: string | null,
) {
  const country = countryValue?.trim();
  const city = cityValue?.trim();

  if (!country) return city ?? "";
  if (!city) return country;
  if (city.toLowerCase().includes(country.toLowerCase())) return city;

  return `${country}, ${city}`;
}
