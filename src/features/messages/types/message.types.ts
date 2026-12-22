export interface MessageReaction {
  emoji?: string;
  userUid?: string;
  [userUid: string]: string | undefined;
}

export interface ChatDeliveryProof {
  requestUid: string;
  driverUid: string;
  itemPhotoUrls: string[];
  note?: string;
}

export interface Message {
  isSending?: boolean;
  previewId?: string;
  id: string;
  conversationUid?: string;
  senderId: string | null;
  text: string;
  createdAt: string;
  type: "system" | "text" | "image" | "voice" | "video";
  mediaUrl: string | null;
  replyToUid: string | null;
  reactions: MessageReaction[] | Record<string, string> | null;
  isRead?: boolean;
  readBy?: string[];
  deletedAt?: string | null;
  updatedAt?: string;
  sender: {
    uid: string;
    displayName: string;
    photoUrl: string | null;
  } | null;
  requestOffer?: {
    requestUid: string;
    offerUid: string;
    proposedLatestBy?: string;
    driverMessage?: string;
  };
  tripOrderUid?: string;
  tripOrderDriverUid?: string;
  deliveryProof?: ChatDeliveryProof;
}

export interface ChatRequestOffer {
  uid: string;
  driverUid: string;
  message: string;
  proposedLatestBy: string;
  status: string;
  createdAt?: string;
}

export interface ChatTripOrder {
  uid: string;
  status: string;
  driverUid: string;
}

export interface MessageListResponse {
  success?: boolean;
  message?: string;
  data: MessageResponse[];
}

export interface MessageResponse {
  id?: string;
  uid?: string;
  conversationId?: string;
  conversationUid?: string;
  senderId?: string | null;
  senderUid?: string | null;
  text?: string;
  content?: string;
  createdAt: string;
  type: Message["type"];
  mediaUrl?: string | null;
  replyToUid?: string | null;
  reactions?: Message["reactions"];
  isRead?: boolean;
  readBy?: string[];
  deletedAt?: string | null;
  updatedAt?: string;
  sender?: Message["sender"];
  metadata?: unknown;
}

export interface ConversationMessagesResponse {
  success?: boolean;
  message?: string;
  data: MessageListResponse["data"];
}

export interface SendMessageApiResponse {
  success: boolean;
  message: string;
  data: MessageListResponse["data"][number];
}

export interface MessageActionResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    deletedCount?: number;
  };
}

export interface ReadConversationResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
    conversationUid: string;
    userUid: string;
    messageUids: string[];
  };
}

export interface ReactToMessageResponse {
  success: boolean;
  message: string;
  data: MessageListResponse["data"][number];
}

export interface CreateConversationData {
  tripId?: string;
  requestId?: string;
  userId?: string;
}

export interface CreateConversationResponse {
  id: string;
  participants:
    | string[]
    | Array<{
        uid: string;
        displayName: string;
        photoUrl: string | null;
      }>;
}

export interface CreateConversationApiResponse {
  success: boolean;
  message: string;
  data: CreateConversationResponse;
}

export interface SendMessageData {
  content: string;
  type?: "text" | "image" | "voice" | "video";
  replyToUid?: string;
}

interface ConversationContext {
  messageType?: string | null;
  stores?: Array<{ uid: string; name: string; image?: string | null }> | null;
  location?: { from?: string | null; to?: string | null } | null;
}

export interface InboxMessage extends ConversationContext {
  msgId: string;
  recipientUid?: string;
  recipientName: string;
  latestMsg: string;
  latestMsgIsOwn?: boolean;
  latestMessageUid?: string;
  contextType: string;
  isRead?: boolean;
  avatarUrl?: string | null;
  timestamp?: string;
  unreadCount?: number;
  requestId?: string | null;
  tripId?: string | null;
}

export interface InboxMessageResponse extends ConversationContext {
  tripUid?: string | null;
  recipientUid?: string | null;
  msgId?: string;
  uid?: string;
  recipient?: {
    uid?: string;
    displayName?: string;
    photoUrl?: string | null;
  } | null;
  recipientName?: string;
  latestMsg?: string;
  latestMsgType?: Message["type"];
  latestMsgSenderUid?: string;
  latestMessageUid?: string;
  contextType?: string;
  isRead?: boolean;
  avatarUrl?: string | null;
  recipientImage?: string | null;
  timestamp?: string;
  unreadCount?: number;
  unreadMessageCount?: number;
  unreadMessagesCount?: number;
  unreadMessages?: number;
  tripId?: string | null;
  requestId?: string | null;
  requestUid?: string | null;
  lastMessage?: {
    content?: string;
    type?: Message["type"];
    senderUid?: string;
    senderId?: string;
    createdAt?: string;
  } | null;
  createdAt?: string;
}
