import { useRouter } from "expo-router";
import { Share } from "react-native";

import { createSharedDetailLink } from "../../../shared/utils/sharedDetailLink";
import type { RequestDetailsResponse } from "../types/request";

interface ConversationMutation {
  isPending: boolean;
  mutateAsync: (payload: {
    requestId: string;
    userId: string;
  }) => Promise<{ id: string }>;
}

export function useRequestDetailsActions(
  request: RequestDetailsResponse | undefined,
  createConversation: ConversationMutation,
  showToast: (message: string) => void,
) {
  const router = useRouter();

  async function shareRequest() {
    if (!request) return;
    try {
      const link = createSharedDetailLink("request", request.uid);
      await Share.share({
        message: `Request: ${request.origin ?? "Location unavailable"} to ${request.destination ?? "Location unavailable"}.\n${link}`,
        url: link,
      });
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : "Unable to share this request.",
      );
    }
  }

  async function handleMessageDriver() {
    if (createConversation.isPending) return;
    if (!request?.driver?.uid) {
      showToast("A driver has not been assigned to this request yet.");
      return;
    }

    try {
      const conversation = await createConversation.mutateAsync({
        requestId: request.uid,
        userId: request.driver.uid,
      });
      router.push({
        pathname: "/chat/[id]",
        params: {
          id: conversation.id,
          recipientUid: request.driver.uid,
          recipientRole: "driver",
          requestUid: request.uid,
          recipientName: request.driver.name ?? "Driver",
        },
      });
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : "Unable to start a conversation with the driver.",
      );
    }
  }

  return { shareRequest, handleMessageDriver };
}
