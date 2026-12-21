import type { PaymentMethodItem } from "../types/paymentMethod.types";

export function getPaymentMethodDisplayName(
  paymentMethod: Pick<
    PaymentMethodItem,
    "brandDisplayName" | "holderName" | "last4"
  >,
) {
  const holderName = paymentMethod.holderName?.trim();
  return holderName
    ? `${holderName} •••• ${paymentMethod.last4}`
    : `${paymentMethod.brandDisplayName} •••• ${paymentMethod.last4}`;
}
