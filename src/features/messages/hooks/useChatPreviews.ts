import { useMemo, useRef, useState } from "react";
import type { Message } from "../types/message.types";

type Preview = Pick<Message, "type" | "text" | "mediaUrl" | "replyToUid">;

export function useChatPreviews(conversationId: string, messages: Message[]) {
  const sequence = useRef(0);
  const [pending, setPending] = useState<Message[]>([]);
  const [localMedia, setLocalMedia] = useState(new Map<string, { uri: string; previewId: string }>());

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
      if (sent && (preview.type === "image" || preview.type === "voice") && uri) {
        // Keep recent local attachments on screen without downloading them again.
        setLocalMedia((current) => {
          const next = new Map(current);
          next.set(sent.id, { uri, previewId: id });
          const oldest = next.keys().next().value;
          if (next.size > 30 && oldest !== undefined) next.delete(oldest);
          return next;
        });
      }
      setPending((current) => current.filter((item) => item.id !== id));
    };
  }

  const visibleMessages = useMemo(() => {
    const confirmed = localMedia.size
      ? messages.map((message) => {
          const local = localMedia.get(message.id);
          return local && !message.deletedAt
            ? { ...message, mediaUrl: local.uri, previewId: local.previewId }
            : message;
        })
      : messages;
    if (!pending.length) return confirmed;
    return [...confirmed, ...pending.filter((item) => item.conversationUid === conversationId)];
  }, [conversationId, messages, pending, localMedia]);

  return { visibleMessages, startPreview };
}
