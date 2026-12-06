const tripDatePattern = /^(\d{4})-(\d{2})-(\d{2})(?:T.+)?$/;

export function parseTripCalendarDate(value: string): Date | null {
  const match = tripDatePattern.exec(value);
  if (!match) return null;
  if (value.length > 10 && Number.isNaN(new Date(value).getTime())) return null;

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

export function getTripDepartureDayBounds(value: string): {
  startAt: number;
  endExclusive: number;
} | null {
  const date = parseTripCalendarDate(value);
  if (!date) return null;

  const startAt = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
  return {
    startAt,
    endExclusive: startAt + 24 * 60 * 60 * 1000,
  };
}

export function formatTripCalendarDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTripDepartureDate(value?: string): string {
  if (!value) return "Not set";
  const date = parseTripCalendarDate(value);
  if (!date) return "Not set";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTripDeliveryDate(value?: string | null): string {
  if (!value) return "Delivery date unavailable";
  const dateValue = /^(\d{4}-\d{2}-\d{2})(?:T|$)/.exec(value)?.[1];
  if (!dateValue) return "Delivery date unavailable";
  const date = parseTripCalendarDate(dateValue);
  if (!date) return "Delivery date unavailable";

  return `Deliver by ${date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

