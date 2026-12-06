export function getInitials(
  name: string | null | undefined,
  fallback = "?",
): string {
  const initials = (typeof name === "string" ? name.trim() : "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || fallback;
}
