import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { parseSharedDetailLink } from "../../../shared/utils/sharedDetailLink";
import { MessageGesturePressable } from "./MessageGesturePressable";
import type {
  ChatRequestOffer,
  ChatTripOrder,
  Message,
} from "../types/message.types";
import type { RequestAction } from "../../request/types/request";
import { RequestOfferMessageCard } from "./RequestOfferMessageCard";
import { SystemChatNotice } from "./SystemChatNotice";
import { TripOrderMessageCard } from "./TripOrderMessageCard";
import { DeliveryProofMessageCard } from "./DeliveryProofMessageCard";
import { SwipeToReplyMessage } from "./SwipeToReplyMessage";
import { ChatMessageMedia } from "./ChatMessageMedia";
import {
  capitalizeMessageType,
  formatMessageTime,
  getReactionCounts,
} from "../utils/messagePresentation";

interface ChatMessageRowProps {
  message: Message;
  imageMessages?: readonly Message[];
  replyMessage?: Message;
  currentUserUid: string;
  selected: boolean;
  selectionMode: boolean;
  requestOffer?: ChatRequestOffer;
  tripOrder?: ChatTripOrder;
  showRequestOfferActions: boolean;
  showTripOrderActions: boolean;
  isRespondingToOffer: boolean;
  respondingOfferAction?: RequestAction;
  isRespondingToOrder: boolean;
  respondingOrderAction?: RequestAction;
  canConfirmDelivery: boolean;
  isConfirmingDelivery: boolean;
  deliveryConfirmed: boolean;
  onOfferAction: (offerUid: string, action: RequestAction) => void;
  onOrderAction: (orderUid: string, action: RequestAction) => void;
  onConfirmDelivery: (requestUid: string) => void;
  onPress: () => void;
  onLongPress: () => void;
  onDoubleTap: () => void;
  onSwipeReply: () => void;
}

export function ChatMessageRow({
  message,
  imageMessages,
  replyMessage,
  currentUserUid,
  selected,
  selectionMode,
  requestOffer,
  tripOrder,
  showRequestOfferActions,
  showTripOrderActions,
  isRespondingToOffer,
  respondingOfferAction,
  isRespondingToOrder,
  respondingOrderAction,
  canConfirmDelivery,
  isConfirmingDelivery,
  deliveryConfirmed,
  onOfferAction,
  onOrderAction,
  onConfirmDelivery,
  onPress,
  onLongPress,
  onDoubleTap,
  onSwipeReply,
}: ChatMessageRowProps) {
  const router = useRouter();
  const { theme } = useUnistyles();

  if (message.type === "system" || message.senderId === null) {
    return <SystemChatNotice message={message} />;
  }

  const isMine =
    message.senderId === "me" ||
    (Boolean(currentUserUid) && message.senderId === currentUserUid);
  const messageText =
    message.type === "text"
      ? message.text
      : message.type === "image"
        ? "Photo"
        : message.type === "voice"
          ? "Voice message"
          : `${capitalizeMessageType(message.type)} message`;
  const latestImageMessage =
    imageMessages?.[imageMessages.length - 1] ?? message;
  const groupedImageUris = imageMessages
    ?.map((imageMessage) => imageMessage.mediaUrl)
    .filter((uri): uri is string => Boolean(uri));
  const sharedTarget =
    message.type === "text" ? parseSharedDetailLink(message.text) : null;
  const reactions = getReactionCounts(message.reactions);
  return (
    <SwipeToReplyMessage enabled={!selectionMode && !message.isSending} onReply={onSwipeReply}>
      <View
        pointerEvents={message.isSending && message.type !== "voice" ? "none" : "auto"}
        style={[
          styles.messageRow,
          isMine ? styles.messageRowMine : styles.messageRowOther,
        ]}
      >
        <View
          style={[
            styles.messageColumn,
            isMine ? styles.messageColumnMine : styles.messageColumnOther,
            requestOffer && styles.messageColumnOffer,
          ]}
        >
          {message.deliveryProof && tripOrder ? (
            <DeliveryProofMessageCard
              proof={message.deliveryProof}
              order={tripOrder}
              canConfirm={canConfirmDelivery}
              isConfirmed={
                deliveryConfirmed ||
                ["completed", "confirmed"].includes(
                  tripOrder.status.toLowerCase(),
                )
              }
              isConfirming={isConfirmingDelivery}
              onConfirm={() => onConfirmDelivery(tripOrder.uid)}
            />
          ) : tripOrder ? (
            <TripOrderMessageCard
              order={tripOrder}
              message={messageText}
              createdAt={message.createdAt}
              isMine={isMine}
              isRead={message.isRead}
              showActions={showTripOrderActions}
              isResponding={isRespondingToOrder}
              respondingAction={respondingOrderAction}
              selected={selected}
              selectionMode={selectionMode}
              onPress={onPress}
              onLongPress={onLongPress}
              onDoubleTap={onDoubleTap}
              onAction={(action) => onOrderAction(tripOrder.uid, action)}
            />
          ) : requestOffer ? (
            <RequestOfferMessageCard
              offer={requestOffer}
              message={messageText}
              createdAt={message.createdAt}
              isMine={isMine}
              isRead={message.isRead}
              showActions={showRequestOfferActions}
              isResponding={isRespondingToOffer}
              respondingAction={respondingOfferAction}
              selected={selected}
              selectionMode={selectionMode}
              onPress={onPress}
              onLongPress={onLongPress}
              onDoubleTap={onDoubleTap}
              onAction={(action) => onOfferAction(requestOffer.uid, action)}
            />
          ) : (
            <MessageGesturePressable
              disabled={message.isSending}
              selectionMode={selectionMode}
              accessibilityLabel={
                selected ? "Deselect message" : "Select message"
              }
              onPress={onPress}
              onLongPress={onLongPress}
              onDoubleTap={onDoubleTap}
              style={[
                styles.bubble,
                isMine ? styles.outgoingBubble : styles.incomingBubble,
                selected && styles.selectedBubble,
              ]}
            >
              {replyMessage ? (
                <View style={styles.messageReplyQuote}>
                  <Text style={styles.messageReplyName} numberOfLines={1}>
                    {replyMessage.sender?.displayName ?? "Message"}
                  </Text>
                  <Text style={styles.messageReplyText} numberOfLines={1}>
                    {replyMessage.text}
                  </Text>
                </View>
              ) : null}
              {message.type === "image" || message.type === "voice" ? (
                message.mediaUrl ? (
                  <ChatMessageMedia
                    type={message.type}
                    uri={message.mediaUrl}
                    imageUris={groupedImageUris}
                  />
                ) : (
                  <Text style={styles.messageText}>
                    {messageText} unavailable
                  </Text>
                )
              ) : (
                <Text style={styles.messageText}>{messageText}</Text>
              )}
              <View style={styles.messageMeta}>
                <Text style={styles.messageTime}>
                  {formatMessageTime(latestImageMessage.createdAt)}
                </Text>
                {message.isSending ? (
                  <Text style={styles.messageTime}>Sending…</Text>
                ) : isMine ? (
                  <MaterialCommunityIcons
                    name={latestImageMessage.isRead ? "check-all" : "check"}
                    size={12}
                    color={
                      latestImageMessage.isRead
                        ? theme.colors.primaryAccent
                        : theme.colors.muted
                    }
                    accessibilityLabel={
                      latestImageMessage.isRead ? "Read" : "Sent"
                    }
                  />
                ) : null}
              </View>
              {selected ? (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={15}
                  color={theme.colors.text}
                  style={styles.selectedMark}
                />
              ) : null}
            </MessageGesturePressable>
          )}
          {sharedTarget ? (
            <MessageGesturePressable
              disabled={message.isSending}
              selectionMode={selectionMode}
              accessibilityLabel={`Open shared ${sharedTarget.type}`}
              onPress={() => {
                if (selectionMode) {
                  onPress();
                  return;
                }
                router.push({
                  pathname:
                    sharedTarget.type === "trip"
                      ? "/shared/trip/[uid]"
                      : "/shared/request/[uid]",
                  params: { uid: sharedTarget.uid },
                });
              }}
              onLongPress={onLongPress}
              onDoubleTap={() => undefined}
              style={styles.sharedLinkButton}
            >
              <MaterialCommunityIcons
                name="open-in-new"
                size={15}
                color={theme.colors.text}
              />
              <Text style={styles.sharedLinkText}>
                Open shared {sharedTarget.type}
              </Text>
            </MessageGesturePressable>
          ) : null}
          {reactions.length ? (
            <View style={styles.reactionsRow}>
              {reactions.map(({ emoji, count }) => (
                <View key={emoji} style={styles.reactionBadge}>
                  <Text style={styles.reactionText}>
                    {emoji} {count > 1 ? count : ""}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {message.deliveryProof || tripOrder || requestOffer ? (
            <View style={styles.messageMeta}>
              <Text style={styles.messageTime}>
                {formatMessageTime(message.createdAt)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </SwipeToReplyMessage>
  );
}

const styles = StyleSheet.create((theme) => ({
  messageRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    marginBottom: theme.spacing.xs,
  },
  messageRowOther: {
    justifyContent: "flex-start",
  },
  messageRowMine: {
    justifyContent: "flex-end",
  },
  messageColumn: {
    maxWidth: "84%",
  },
  messageColumnOffer: {
    flexGrow: 1,
  },
  messageColumnOther: {
    alignItems: "flex-start",
  },
  messageColumnMine: {
    alignItems: "flex-end",
  },
  bubble: {
    borderRadius: 18,
    borderWidth: 0,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.xs,
  },
  incomingBubble: {
    backgroundColor: theme.colors.surface,
    borderBottomLeftRadius: 4,
    marginLeft: theme.spacing.xs,
  },
  outgoingBubble: {
    backgroundColor: theme.colors.primarySoft,
    borderBottomRightRadius: 4,
    marginRight: theme.spacing.xs,
  },
  selectedBubble: {
    borderColor: theme.colors.primaryAccent,
    borderWidth: 2,
    paddingRight: theme.spacing.lg,
  },
  selectedMark: {
    position: "absolute",
    right: 4,
    top: 4,
  },
  messageText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  sharedLinkButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  sharedLinkText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  messageReplyQuote: {
    borderLeftColor: theme.colors.primaryAccent,
    borderLeftWidth: 2,
    marginBottom: theme.spacing.xs,
    paddingLeft: theme.spacing.xs,
  },
  messageReplyName: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  messageReplyText: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
    marginTop: 2,
  },
  messageMeta: {
    alignItems: "center",
    alignSelf: "flex-end",
    flexDirection: "row",
    gap: 4,
    marginLeft: theme.spacing.md,
    marginTop: 1,
    minHeight: 14,
  },
  reactionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    marginTop: 3,
  },
  reactionBadge: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
  },
  reactionText: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
  },
  messageTime: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
}));
