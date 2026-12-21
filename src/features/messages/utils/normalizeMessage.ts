import type {
  Message,
  MessageResponse,
} from "../types/message.types";
import { parseRequestOfferMessage } from "./requestOfferMessage";

export function normalizeMessage(
  message: MessageResponse,
  conversationUid?: string,
): Message {
  const id = message.id || message.uid;
  if (!id) {
    throw new Error("The message response did not include a message ID.");
  }

  const parsedOfferMessage = parseRequestOfferMessage(
    message.text ?? message.content ?? "",
  );

  return {
    id,
    conversationUid:
      message.conversationUid ?? message.conversationId ?? conversationUid,
    senderId: message.senderId ?? message.senderUid ?? null,
    text: parsedOfferMessage.visibleMessage,
    requestOffer: parsedOfferMessage.requestOffer,
    tripOrderUid: parsedOfferMessage.tripOrderUid,
    tripOrderDriverUid: parsedOfferMessage.tripOrderDriverUid,
    deliveryProof: parsedOfferMessage.deliveryProof,
    createdAt: message.createdAt,
    type: message.type,
    mediaUrl: resolveMessageMediaUrl(
      message.type,
      message.mediaUrl ?? message.content ?? message.text,
    ),
    replyToUid: message.replyToUid ?? null,
    reactions: message.reactions ?? null,
    isRead: message.isRead,
    readBy: message.readBy,
    deletedAt: message.deletedAt ?? null,
    updatedAt: message.updatedAt,
    sender: message.sender ?? null,
  };
}

function resolveMessageMediaUrl(
  type: Message["type"],
  value: string | undefined,
): string | null {
  if ((type !== "image" && type !== "voice") || !value) return null;
  if (/^https?:\/\//i.test(value)) return value;

  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "");
  if (!baseUrl) return null;
  const path = value.startsWith("/") ? value : `/${value}`;
  const mediaBaseUrl = baseUrl.replace(/\/v\d+\/?$/i, "");
  if (/^\/(?:v\d+\/)?media\//i.test(path)) {
    return `${mediaBaseUrl}${path}`;
  }
  const key = value
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${mediaBaseUrl}/v1/media/${key}`;
}
