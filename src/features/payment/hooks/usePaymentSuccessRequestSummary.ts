import { useEffect } from "react";

import { useToast } from "../../../shared/components/ToastProvider";
import { useRequestDetails } from "../../request/hooks/useRequestDetails";
import { parseCurrencyAmount } from "../utils/paymentAmounts";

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
