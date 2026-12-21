import { useMutation, useQueryClient } from "@tanstack/react-query";

import { requestService } from "../services/request.service";
import type { AddRequestDeliveryProofPayload } from "../types/requestDeliveryProof";

export function useAddDeliveryProof(requestUid: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddRequestDeliveryProofPayload) =>
      requestService.addDeliveryProof(requestUid, payload),
    onSuccess: async (request) => {
      queryClient.setQueryData(
        ["requests", "details", requestUid],
        request,
      );
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
  });
}
