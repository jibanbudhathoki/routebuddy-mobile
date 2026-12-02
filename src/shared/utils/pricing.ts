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

export function calculateEstimate(
  items: Array<{ estimatedPrice: string | number }>,
  taxRate: number | null = null,
): PricingEstimate {
  const subtotal = items.reduce((sum, item) => {
    const price = typeof item.estimatedPrice === "string" ? parseFloat(item.estimatedPrice) : item.estimatedPrice;
    return sum + (price || 0);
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
