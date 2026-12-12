import { useQueryClient } from "@tanstack/react-query";

import { useCreateConversation } from "../../messages/hooks/useMessages";
import { messageService } from "../../messages/services/messageService";
import type { RequestDeliveryStatus, RequestDetailsResponse } from "../types/request";

type StatusMessageRequest = Pick<
  RequestDetailsResponse,
  "uid" | "requester" | "trip"
>;

export function useSendRequestStatusMessage() {
  const queryClient = useQueryClient();
  const createConversation = useCreateConversation();

  async function sendStatusMessage(
    request: StatusMessageRequest,
    status: RequestDeliveryStatus,
    tripUid?: string,
  ) {
    await createAndSendStatusMessage(request, status, tripUid);
    await queryClient.invalidateQueries({ queryKey: ["messages"] });
  }

  async function sendStatusMessages(
    requests: StatusMessageRequest[],
    status: RequestDeliveryStatus,
    tripUid?: string,
  ) {
    const results = await Promise.allSettled(
      requests.map((request) =>
        createAndSendStatusMessage(request, status, tripUid),
      ),
    );
    await queryClient.invalidateQueries({ queryKey: ["messages"] });
    return results.flatMap((result) =>
      result.status === "rejected" ? [result.reason] : [],
    );
  }

  async function createAndSendStatusMessage(
    request: StatusMessageRequest,
    status: RequestDeliveryStatus,
    tripUid?: string,
  ) {
    const conversationTripUid = tripUid?.trim() || request.trip?.uid;
    const conversation = await createConversation.mutateAsync({
      requestId: request.uid,
      ...(conversationTripUid ? { tripId: conversationTripUid } : {}),
      userId: request.requester.uid,
    });
    await messageService.sendMessage(conversation.id, {
      content: `The driver updated the request status to ${formatStatus(status)}.`,
      type: "text",
    });
  }

  return { sendStatusMessage, sendStatusMessages };
}

function formatStatus(status: string) {
  return status.replace(/[_-]/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase(),
  );
}
