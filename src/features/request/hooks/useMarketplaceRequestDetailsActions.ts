import { useRouter } from "expo-router";
import { Share } from "react-native";

import { createSharedDetailLink } from "../../../shared/utils/sharedDetailLink";
import type { RequestDetailsResponse } from "../types/request";

interface ConversationResult {
  id: string;
}

interface ConversationMutation {
  isPending: boolean;
  mutateAsync: (payload: {
    requestId: string;
    userId: string;
  }) => Promise<ConversationResult>;
}

export function useMarketplaceRequestDetailsActions(
  request: RequestDetailsResponse | undefined,
  createConversation: ConversationMutation,
  showToast: (message: string) => void,
) {
  const router = useRouter();

  async function handleMessageRequester() {
    if (createConversation.isPending) return;
    if (!request?.requester.uid) {
      showToast("Requester details are unavailable for this request.");
      return;
    }

    try {
      const conversation = await createConversation.mutateAsync({
        requestId: request.uid,
        userId: request.requester.uid,
      });
      router.push({
        pathname: "/chat/[id]",
        params: {
          id: conversation.id,
          recipientUid: request.requester.uid,
          recipientRole: "requester",
          requestUid: request.uid,
          recipientName:
            request.requester.name ?? request.requester.fName ?? "Requester",
        },
      });
    } catch (failure) {
      showToast(
        failure instanceof Error
          ? failure.message
          : "Unable to start a conversation with the requester.",
      );
    }
  }

  async function shareRequest() {
    if (!request) return;
    try {
      const link = createSharedDetailLink("request", request.uid);
      await Share.share({
        message: `Request: ${request.origin} to ${request.destination}.\n${link}`,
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

  return { handleMessageRequester, shareRequest };
}
