import type { HomeFilterOption } from "../types/homeFilters";

export function createTextFilterOptions(
  values: string[],
  allLabel: string,
): HomeFilterOption[] {
  const uniqueValues = new Map<string, string>();
  values.forEach((value) => {
    const label = value.trim();
    const key = normalizeFilterValue(label);
    if (key && !uniqueValues.has(key)) uniqueValues.set(key, label);
  });

  return [
    { value: "", label: allLabel },
    ...Array.from(uniqueValues.values())
      .sort((left, right) => left.localeCompare(right))
      .map((label) => ({ value: label, label })),
  ];
}

export function createDateFilterOptions(
  values: string[],
  useUtc = false,
): HomeFilterOption[] {
  const uniqueDates = new Map<string, string>();

  values.forEach((value) => {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return;
    const key = getDateKey(date, useUtc);
    if (!uniqueDates.has(key)) {
      uniqueDates.set(
        key,
        date.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
          ...(useUtc ? { timeZone: "UTC" } : {}),
        }),
      );
    }
  });

  return [
    { value: "", label: "Any date" },
    ...Array.from(uniqueDates.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([value, label]) => ({ value, label })),
  ];
}

export function normalizeFilterValue(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

export function parseFilterDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function formatFilterDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getFilterDateKey(value: string, useUtc = false): string {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const dateOnly = new Date(Date.UTC(year, month - 1, day));
    if (
      dateOnly.getUTCFullYear() !== year ||
      dateOnly.getUTCMonth() !== month - 1 ||
      dateOnly.getUTCDate() !== day
    ) {
      return "";
    }
    return value;
  }

  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return getDateKey(date, useUtc);
}

export function matchesFilterDateRange(
  value: string,
  dateFrom: string,
  dateTo: string,
  useUtc = false,
): boolean {
  if (!dateFrom && !dateTo) return true;

  const date = getFilterDateKey(value, useUtc);
  return Boolean(
    date &&
      (!dateFrom || date >= dateFrom) &&
      (!dateTo || date <= dateTo),
  );
}

function getDateKey(date: Date, useUtc: boolean): string {
  const year = useUtc ? date.getUTCFullYear() : date.getFullYear();
  const month = (useUtc ? date.getUTCMonth() : date.getMonth()) + 1;
  const day = useUtc ? date.getUTCDate() : date.getDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
