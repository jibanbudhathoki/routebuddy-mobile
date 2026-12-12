import { DEFAULT_PRICING_CURRENCY } from "./pricing";

export function normalizeCurrencyCode(currency?: string | null): string {
  const currencyCode = currency?.trim().toUpperCase();

  if (!currencyCode || currencyCode === "$" || currencyCode === "CA$") {
    return DEFAULT_PRICING_CURRENCY;
  }

  return currencyCode;
}

export function formatCurrencyAmount(
  amountValue: string | number | null | undefined,
  currency?: string | null,
): string | null {
  if (amountValue == null) {
    return null;
  }

  const amount = String(amountValue).trim();
  if (!amount) {
    return null;
  }

  const currencyCode = normalizeCurrencyCode(currency);
  const escapedCurrencyCode = currencyCode.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
  const prefixPattern = new RegExp(
    `^(?:${escapedCurrencyCode}|CA\\$|C\\$|\\$)\\s*`,
    "i",
  );
  const suffixPattern = new RegExp(`\\s*${escapedCurrencyCode}$`, "i");
  let normalizedAmount = amount;

  while (prefixPattern.test(normalizedAmount)) {
    normalizedAmount = normalizedAmount.replace(prefixPattern, "").trim();
  }

  normalizedAmount = normalizedAmount.replace(suffixPattern, "").trim();
  return normalizedAmount ? `${currencyCode} ${normalizedAmount}` : null;
}
