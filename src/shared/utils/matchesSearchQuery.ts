export function matchesSearchQuery(
  query: string,
  searchableValues: readonly (string | null | undefined)[],
): boolean {
  const searchTerms = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (searchTerms.length === 0) return true;

  const searchableText = normalizeSearchText(
    searchableValues.filter(Boolean).join(" "),
  );
  return searchTerms.every((term) => searchableText.includes(term));
}

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
