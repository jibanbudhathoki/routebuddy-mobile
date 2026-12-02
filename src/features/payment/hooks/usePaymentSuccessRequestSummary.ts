import { useEffect } from "react";

import { useToast } from "../../../shared/components/ToastProvider";
import { useRequestDetails } from "../../request/hooks/useRequestDetails";

interface UsePaymentSuccessRequestSummaryParams {
  requestUid: string;
  isRequestPublished: boolean;
  fallbackTotalCost?: string;
}

export function usePaymentSuccessRequestSummary({
  requestUid,
  isRequestPublished,
  fallbackTotalCost,
}: UsePaymentSuccessRequestSummaryParams) {
  const query = useRequestDetails(isRequestPublished ? requestUid : "");
  const { showToast } = useToast();
  const details = query.data;

  useEffect(() => {
    if (isRequestPublished && query.error) {
      showToast(
        `Request details could not be refreshed: ${query.error.message}`,
        { title: "Using published request total", variant: "error" },
      );
    }
  }, [isRequestPublished, query.error, showToast]);

  return {
    details,
    itemCount: details?.items?.length ?? 0,
    subtotal: parseCurrencyAmount(details?.itemSubtotal),
    serviceFee: parseCurrencyAmount(details?.serviceFee),
    taxes: parseCurrencyAmount(details?.tax),
    total:
      parseCurrencyAmount(details?.total) ??
      parseCurrencyAmount(fallbackTotalCost),
  };
}

function parseCurrencyAmount(
  value: string | number | null | undefined,
): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (!value) return null;

  const amount = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(amount) ? amount : null;
}
