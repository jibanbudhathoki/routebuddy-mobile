import type { RequestDetailsResponse } from "../../request/types/request";
import type { RequestStatusTimestamps } from "../../request/components/RequestStatusTimeline";
import type { Message } from "../types/message.types";

export function getRequestStatusTimestamps(
  request: RequestDetailsResponse | undefined,
  messages: Message[],
): RequestStatusTimestamps | undefined {
  if (!request) return undefined;

  return messages.reduce<RequestStatusTimestamps>((timestamps, message) => {
    if (/\bdriver accepted (?:the )?(?:request|order)\b/i.test(message.text)) {
      timestamps.accepted = message.createdAt;
    }

    const statusMatch = message.text.match(
      /\brequest status to\s+(shopping|delivering|delivered)\b/i,
    );
    const updatedStatus = statusMatch?.[1]?.toLowerCase();
    if (
      updatedStatus === "shopping" ||
      updatedStatus === "delivering" ||
      updatedStatus === "delivered"
    ) {
      timestamps[updatedStatus] = message.createdAt;
    }

    if (message.deliveryProof?.requestUid === request.uid) {
      timestamps.delivered = message.createdAt;
    }

    return timestamps;
  }, {});
}
