import { useMutation } from "@tanstack/react-query";
import { paymentService } from "../services/payment.service";

export function useConfirmDelivery() {
  return useMutation({
    mutationFn: (requestSlug: string) =>
      paymentService.confirmDelivery(requestSlug),
  });
}
