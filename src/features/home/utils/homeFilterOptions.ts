/** Today's local date in the filters' YYYY-MM-DD format. */
export function getTodayFilterDate(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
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

export function toFilterDateBound(
  value: string,
  endOfDay = false,
  useUtc = false,
): string | undefined {
  const parsedDate = parseFilterDate(value);
  if (!parsedDate) return undefined;

  const date = useUtc
    ? new Date(
        Date.UTC(
          parsedDate.getFullYear(),
          parsedDate.getMonth(),
          parsedDate.getDate(),
        ),
      )
    : parsedDate;
  if (endOfDay) {
    if (useUtc) date.setUTCHours(23, 59, 59, 999);
    else date.setHours(23, 59, 59, 999);
  }
  return date.toISOString();
}
