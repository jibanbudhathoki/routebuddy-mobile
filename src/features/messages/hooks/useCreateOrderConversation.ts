import { useMutation, useQueryClient } from "@tanstack/react-query";
import { messageService } from "../services/messageService";
import { messageKeys } from "./useMessages";

export interface CreateOrderConversationInput {
  tripId: string;
  requestId: string;
  driverUid: string;
  message: string;
}

async function findExistingTripConversationId(
  tripId: string,
  requestId: string,
  driverUid: string,
): Promise<string | null> {
  try {
    const conversations = await messageService.listMessages();
    const withDriverOnTrip = conversations.filter(
      (conversation) =>
        conversation.recipientUid === driverUid &&
        conversation.tripId === tripId,
    );
    const match =
      withDriverOnTrip.find((conversation) => conversation.requestId === requestId) ??
      withDriverOnTrip[0];
    return match?.msgId ?? null;
  } catch {
    // If the inbox can't be loaded, fall back to creating the conversation.
    return null;
  }
}

export function useCreateOrderConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      tripId,
      requestId,
      driverUid,
      message,
    }: CreateOrderConversationInput) => {
      // Keep a single chat between the shopper and the driver for this trip:
      // reuse one that already exists (e.g. from "Message Driver", or one the
      // backend created with the order) instead of starting another.
      const existingConversationId = await findExistingTripConversationId(
        tripId,
        requestId,
        driverUid,
      );
      const conversation = existingConversationId
        ? { id: existingConversationId }
        : await messageService.createConversation({
            tripId,
            requestId,
            userId: driverUid,
          });
      const existingMessages = await messageService.getConversationMessages(
        conversation.id,
      );
      const alreadySent = existingMessages.some(
        (existingMessage) =>
          existingMessage.tripOrderUid === requestId &&
          existingMessage.tripOrderDriverUid === driverUid,
      );
      if (alreadySent) return conversation;

      await messageService.sendMessage(conversation.id, {
        content: message,
        type: "text",
      });
      return conversation;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: messageKeys.conversations(),
      });
    },
  });
}
