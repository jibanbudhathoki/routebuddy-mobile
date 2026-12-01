import type { Message } from "../types/message.types";
import { resolveAvatarUrl } from "./resolveAvatarUrl";

export async function getConversationParticipantAvatar(
  currentUserUid: string,
  getMessages: () => Promise<Message[]>,
): Promise<string | null> {
  if (!currentUserUid) return null;

  const messages = await getMessages();
  const participant = [...messages]
    .reverse()
    .find((message) => {
      if (message.senderId === "me") return false;

      const senderUid = message.sender?.uid ?? message.senderId;
      return Boolean(
        senderUid &&
          senderUid !== currentUserUid &&
          message.sender?.photoUrl,
      );
    })?.sender;
  return resolveAvatarUrl(participant?.photoUrl);
}
