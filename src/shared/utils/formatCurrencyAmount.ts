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

  const currencyCode = currency?.trim();
  if (
    !currencyCode ||
    amount.toUpperCase() === currencyCode.toUpperCase() ||
    amount.toUpperCase().startsWith(`${currencyCode} `.toUpperCase())
  ) {
    return amount;
  }

  return `${currencyCode} ${amount}`;
}
