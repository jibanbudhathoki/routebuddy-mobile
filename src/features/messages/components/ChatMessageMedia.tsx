import type { Message } from "../types/message.types";
import { ChatMessageImages } from "./ChatMessageImages";
import { ChatVoiceMessagePlayer } from "./ChatVoiceMessagePlayer";

interface ChatMessageMediaProps {
  type: Message["type"];
  uri: string | null;
  imageUris?: readonly string[];
}

export function ChatMessageMedia({
  type,
  uri,
  imageUris,
}: ChatMessageMediaProps) {
  const imageList = imageUris?.length ? imageUris : uri ? [uri] : [];

  if (type === "image") {
    return <ChatMessageImages uris={imageList} />;
  }
  if (type === "voice" && uri) {
    return <ChatVoiceMessagePlayer uri={uri} />;
  }

  return null;
}
