import { useMemo, useRef, useState } from "react";
import type { Message } from "../types/message.types";

type Preview = Pick<Message, "type" | "text" | "mediaUrl" | "replyToUid">;

export function useChatPreviews(conversationId: string, messages: Message[]) {
  const sequence = useRef(0);
  const [pending, setPending] = useState<Message[]>([]);
  const [localPhotos, setLocalPhotos] = useState(new Map<string, string>());

  function startPreview(preview: Preview) {
    const id = `pending-${++sequence.current}`;
    const message: Message = {
      ...preview,
      id,
      conversationUid: conversationId,
      senderId: "me",
      sender: null,
      reactions: null,
      createdAt: new Date().toISOString(),
      isSending: true,
    };
    setPending((current) => [...current, message]);

    return (sent?: Message) => {
      const uri = preview.mediaUrl;
      if (sent && preview.type === "image" && uri) {
        // Keep recent local photos on screen without downloading them again.
        setLocalPhotos((current) => {
          const next = new Map(current);
          next.set(sent.id, uri);
          const oldest = next.keys().next().value;
          if (next.size > 30 && oldest !== undefined) next.delete(oldest);
          return next;
        });
      }
      setPending((current) => current.filter((item) => item.id !== id));
    };
  }

  const visibleMessages = useMemo(() => {
    const confirmed = localPhotos.size
      ? messages.map((message) => {
          const uri = localPhotos.get(message.id);
          return uri && !message.deletedAt ? { ...message, mediaUrl: uri } : message;
        })
      : messages;
    if (!pending.length) return confirmed;
    return [...confirmed, ...pending.filter((item) => item.conversationUid === conversationId)];
  }, [conversationId, messages, pending, localPhotos]);

  return { visibleMessages, startPreview };
}
