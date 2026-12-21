export const DEFAULT_PRICING_CURRENCY = "CAD";

export const PRICING_RATES = {
  SERVICE_FEE_RATE: 0.15,
  PAYMENT_PROCESSING_RATE: 0.029,
  PAYMENT_PROCESSING_FIXED: 0.30,
};

export interface PricingEstimate {
  subtotal: number;
  serviceFee: number;
  taxes: number | null;
  paymentProcessing: number;
  total: number;
  taxRate: number | null;
}

export const MIN_ITEM_QUANTITY = 1;
export const MAX_ITEM_QUANTITY = 99;

/** A whole quantity between 1 and 99; anything missing or invalid counts as 1. */
export function normalizeItemQuantity(quantity: unknown): number {
  const value = Number(quantity);
  if (!Number.isFinite(value)) return MIN_ITEM_QUANTITY;
  return Math.min(
    MAX_ITEM_QUANTITY,
    Math.max(MIN_ITEM_QUANTITY, Math.trunc(value)),
  );
}

/** "2 × Milk" for more than one, otherwise just the name. */
export function formatItemNameWithQuantity(name: string, quantity: unknown) {
  const count = normalizeItemQuantity(quantity);
  return count > 1 ? `${count} × ${name}` : name;
}

/**
 * Unit price × quantity, as a number. Accepts amounts such as "5.79",
 * "CAD 5.79" or "$1,005.79"; returns null when the price can't be read.
 */
export function getItemLineTotal(
  unitPrice: string | number | null | undefined,
  quantity: unknown,
): number | null {
  if (unitPrice == null) return null;
  const amount =
    typeof unitPrice === "number"
      ? unitPrice
      : Number(unitPrice.replace(/[^0-9.-]/g, ""));
  if (typeof unitPrice === "string" && !/\d/.test(unitPrice)) return null;
  return Number.isFinite(amount) ? amount * normalizeItemQuantity(quantity) : null;
}

export function calculateEstimate(
  items: Array<{ estimatedPrice: string | number; quantity?: number }>,
  taxRate: number | null = null,
): PricingEstimate {
  const subtotal = items.reduce((sum, item) => {
    const price = typeof item.estimatedPrice === "string" ? parseFloat(item.estimatedPrice) : item.estimatedPrice;
    return sum + (price || 0) * normalizeItemQuantity(item.quantity);
  }, 0);

  const serviceFee = subtotal * PRICING_RATES.SERVICE_FEE_RATE;
  const taxes = taxRate === null ? null : subtotal * (taxRate / 100);
  const paymentProcessing = items.length > 0 ? (subtotal * PRICING_RATES.PAYMENT_PROCESSING_RATE) + PRICING_RATES.PAYMENT_PROCESSING_FIXED : 0;
  const total = items.length > 0
    ? subtotal + serviceFee + (taxes ?? 0) + paymentProcessing
    : 0;

  return {
    subtotal,
    serviceFee,
    taxes,
    paymentProcessing,
    total,
    taxRate,
  };
}
