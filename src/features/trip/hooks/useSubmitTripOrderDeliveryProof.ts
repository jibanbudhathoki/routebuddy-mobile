import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "../../../shared/api/apiClient";
import { useCreateConversation } from "../../messages/hooks/useMessages";
import { messageService } from "../../messages/services/messageService";
import { createDeliveryProofMessage } from "../../messages/utils/requestOfferMessage";
import { getRequestDetails } from "../../request/services/request.service";
import { useAddDeliveryProof } from "../../request/hooks/useDeliveryProof";
import type { RequestDetailsResponse } from "../../request/types/request";
import type {
  AddRequestDeliveryProofPayload,
} from "../../request/types/requestDeliveryProof";
import { useUpdateRequestStatus } from "../../request/hooks/useUpdateRequestStatus";
import { tripOrderKeys } from "./useTripOrders";

function getPhotoUrls(request: RequestDetailsResponse): string[] {
  let proof = request.deliveryProof;
  if (typeof proof === "string") {
    if (/^https?:\/\//i.test(proof)) return [proof];
    try {
      proof = JSON.parse(proof);
    } catch {
      return [];
    }
  }
  const urls = typeof proof === "object" && proof?.itemPhotoUrls;
  return Array.isArray(urls) ? urls.filter(url => typeof url === "string" && url) : [];
}

interface SavedDeliveryProof {
  payload: AddRequestDeliveryProofPayload;
  savedRequest?: RequestDetailsResponse;
}

export function useSubmitTripOrderDeliveryProof(
  requestUid: string,
  order?: RequestDetailsResponse,
) {
  const queryClient = useQueryClient();
  const [deliveryProof, setDeliveryProof] =
    useState<SavedDeliveryProof | null>(null);
  const updateStatus = useUpdateRequestStatus(requestUid);
  const addDeliveryProof = useAddDeliveryProof(requestUid);
  const createConversation = useCreateConversation();

  async function submit(payload: AddRequestDeliveryProofPayload) {
    if (!requestUid || !order) {
      throw new Error("Order details are required to submit delivery proof.");
    }
    const driverUid = order.driver?.uid;
    if (!driverUid) {
      throw new Error("The assigned driver could not be identified.");
    }

    let proof = deliveryProof;
    if (!proof) {
      proof = {
        payload,
      };
      setDeliveryProof(proof);
    }

    let updatedRequest = proof.savedRequest ?? order;
    if (updatedRequest.status.toLowerCase() !== "delivered") {
      try {
        updatedRequest = await updateStatus.mutateAsync("delivered");
      } catch (failure) {
        throw new Error(
          failure instanceof ApiError
            ? failure.message
            : failure instanceof Error
              ? `Delivery photos are ready, but the request could not be marked delivered: ${failure.message}`
            : "Delivery photos are ready, but the request could not be marked delivered.",
        );
      }
      const tripUid = updatedRequest.trip?.uid ?? order.trip?.uid;
      if (tripUid) {
        await queryClient.invalidateQueries({
          queryKey: tripOrderKeys.byTrip(tripUid),
        });
      }
    }

    if (!proof.savedRequest) {
      updatedRequest = await addDeliveryProof.mutateAsync(proof.payload);
      proof = { ...proof, savedRequest: updatedRequest };
      setDeliveryProof(proof);
    }

    const requesterUid = updatedRequest.requester?.uid ?? order.requester.uid;
    const tripUid = updatedRequest.trip?.uid ?? order.trip?.uid;
    try {
      let itemPhotoUrls = getPhotoUrls(updatedRequest);
      if (!itemPhotoUrls.length) {
        itemPhotoUrls = getPhotoUrls(await getRequestDetails(requestUid));
      }
      if (!itemPhotoUrls.length) {
        throw new Error("The saved proof has no photo URLs yet. Please retry.");
      }
      const conversation = await createConversation.mutateAsync({
        requestId: updatedRequest.uid,
        tripId: tripUid,
        ...(requesterUid ? { userId: requesterUid } : {}),
      });
      const existingMessages = await messageService.getConversationMessages(
        conversation.id,
      );
      const alreadyShared = existingMessages.some(
        (message) =>
          message.deliveryProof?.requestUid === updatedRequest.uid &&
          message.deliveryProof.driverUid === driverUid &&
          message.deliveryProof.itemPhotoUrls.length ===
            itemPhotoUrls.length &&
          message.deliveryProof.itemPhotoUrls.every((url) =>
            itemPhotoUrls.includes(url),
          ),
      );
      if (!alreadyShared) {
        await messageService.sendMessage(conversation.id, {
          content: createDeliveryProofMessage({
            requestUid: updatedRequest.uid,
            driverUid,
            itemPhotoUrls,
            note: proof.payload.note,
          }),
          type: "text",
        });
      }
      await queryClient.invalidateQueries({ queryKey: ["messages"] });
      setDeliveryProof(null);
    } catch (failure) {
      throw new Error(
        failure instanceof ApiError
          ? failure.message
          : failure instanceof Error
            ? `Request marked delivered, but delivery proof could not be shared in chat: ${failure.message}`
          : "Request marked delivered, but delivery proof could not be shared in chat.",
      );
    }
  }

  return {
    submit,
    submissionState: deliveryProof?.savedRequest
      ? ("saved" as const)
      : deliveryProof
        ? ("prepared" as const)
        : ("idle" as const),
    preparedPhotoCount: deliveryProof?.payload.itemPhotos.length ?? 0,
    hasPendingProof: Boolean(deliveryProof),
    isSubmitting:
      addDeliveryProof.isPending ||
      updateStatus.isPending ||
      createConversation.isPending,
  };
}
