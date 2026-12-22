import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Keyboard, View } from "react-native";
import {
  KeyboardStickyView,
  useKeyboardState,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getAuthSession } from "../../auth/services/authStorage";
import {
  useConversationMessages,
  useListMessages,
  useSendConversationMessage,
} from "../hooks/useMessages";
import { useChatMessageInteractions } from "../hooks/useChatMessageInteractions";
import { useChatPreviews } from "../hooks/useChatPreviews";
import { useChatMedia } from "../hooks/useChatMedia";
import { useChatRequestActions } from "../hooks/useChatRequestActions";
import { MessageDialog } from "../components/MessageDialog";
import { ConversationDrawer } from "../components/ConversationDrawer";
import { useUpdateTripStatus } from "../../trip/hooks/useUpdateTripStatus";
import { useUpdateRequestStatus } from "../../request/hooks/useUpdateRequestStatus";
import { useSendRequestStatusMessage } from "../../request/hooks/useSendRequestStatusMessage";
import { useQueryClient } from "@tanstack/react-query";
import { tripOrderKeys } from "../../trip/hooks/useTripOrders";
import { tripService } from "../../trip/services/trip.service";
import { requestService } from "../../request/services/request.service";
import { ChatComposer } from "../components/ChatComposer";
import { ChatMessagesPanel } from "../components/ChatMessagesPanel";
import { ChatDetailHeader } from "../components/ChatDetailHeader";
import { RequestDeliveryProofSheet } from "../../request/components/RequestDeliveryProofSheet";
import { SelectedMessageReactions } from "../components/SelectedMessageReactions";
import type { InboxMessage } from "../types/message.types";
import { formatContextTitle, isRequestConversation } from "../utils/formatContextTitle";
import { getChatProfile } from "../utils/chatProfile";
import { getTopSafeAreaInset } from "../../../shared/utils/safeArea";
import { resolveAvatarUrl } from "../../../shared/utils/resolveAvatarUrl";
import type { ChatDetailScreenProps } from "../types/chatDetailScreen.types";
import { getRequestStatusTimestamps } from "../utils/getRequestStatusTimestamps";
import { useToast } from "../../../shared/components/ToastProvider";
import { StyleSheet } from "react-native-unistyles";

export function ChatDetailScreen({
  trip,
  requestUid,
  request,
  requesterUid,
  requestOffers = [],
  tripOrder,
  orderDriverUid,
  respondingOffer,
  respondingOrder,
  isConfirmingDelivery = false,
  onOfferAction,
  onOrderAction,
  onConfirmDelivery,
  onDeliveryConfirmed,
  deliveryProofAction,
}: ChatDetailScreenProps = {}) {
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardState((state) => state.isVisible);
  const keyboardHeight = useKeyboardState((state) => state.height);
  const isKeyboardActive = isKeyboardVisible && Math.abs(keyboardHeight) > 0;
  const router = useRouter();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const tripStatusMutation = useUpdateTripStatus();
  const requestStatusMutation = useUpdateRequestStatus(requestUid || "");
  const statusMessages = useSendRequestStatusMessage();
  const {
    id: routeId,
    recipientName: routeRecipientName,
    recipientUid: routeRecipientUid,
    recipientRole,
  } = useLocalSearchParams<{
    id?: string;
    recipientName?: string;
    recipientUid?: string;
    recipientRole?: string;
  }>();
  const conversationId = typeof routeId === "string" ? routeId : "";
  const {
    data: messages = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useConversationMessages(conversationId);
  const { data: inbox = [] } = useListMessages();
  const sendMessage = useSendConversationMessage(conversationId);
  const interactions = useChatMessageInteractions(conversationId);
  const { visibleMessages, startPreview } = useChatPreviews(conversationId, messages);
  const media = useChatMedia({
    startPreview,
    conversationId,
    replyToUid: interactions.replyTo?.id,
    onSent: () => {
      interactions.setError("");
      interactions.setReplyTo((current) => current === interactions.replyTo ? null : current);
    },
    onError: (failure) => interactions.setError(failure.message),
  });
  const [messageText, setMessageText] = useState("");
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [currentUserUid, setCurrentUserUid] = useState("");
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const [isDeliveryProofSheetVisible, setDeliveryProofSheetVisible] =
    useState(false);
  const isPullRefreshInProgress = useRef(false);
  const {
    replyTo,
    setReplyTo,
    selectedMessageIds,
    setSelectedMessageIds,
    showReactionPicker,
    dialog,
    setDialog,
  } = interactions;

  useEffect(() => {
    let isActive = true;
    getAuthSession()
      .then((session) => {
        if (isActive) setCurrentUserUid(session?.user.id ?? "");
      })
      .catch((failure: unknown) => {
        if (isActive) {
          interactions.setError(
            failure instanceof Error
              ? failure.message
              : "Could not identify the current user.",
          );
        }
      });
    return () => {
      isActive = false;
    };
  }, [interactions.setError]);

  const conversation = inbox.find((item) => item.msgId === conversationId) as
    | InboxMessage
    | undefined;
  const recipientUid = conversation?.recipientUid || routeRecipientUid;
  const otherParticipantMessage = messages.find((message) => {
    if (message.type === "system" || message.senderId === "me") return false;
    const senderUid = message.sender?.uid ?? message.senderId;
    if (recipientUid) return senderUid === recipientUid;
    return Boolean(currentUserUid && senderUid && senderUid !== currentUserUid);
  });
  const otherParticipant = otherParticipantMessage?.sender;
  const participantUid = recipientUid || otherParticipant?.uid || otherParticipantMessage?.senderId || undefined;
  const isOrder = request?.kind === "order" || conversation?.messageType === "order_request";
  const profile = getChatProfile({
    currentUserUid,
    participantUid: participantUid || (isOrder &&
      requesterUid === currentUserUid ? orderDriverUid : undefined),
    requesterUid,
    driverUid: orderDriverUid,
    recipientRole: routeRecipientUid === participantUid ? recipientRole : undefined,
  });
  const participantName =
    otherParticipant?.displayName ??
    conversation?.recipientName ??
    routeRecipientName ??
    "Conversation";
  const contextType = conversation?.contextType ??
    (requestUid && !tripOrder ? "request" : "trip");
  const isRequest = isRequestConversation(contextType);
  const contextTitle = formatContextTitle(contextType);
  const requestParticipantAvatar =
    participantUid && participantUid === request?.requester.uid
      ? request.requester.photoUrl
      : participantUid && participantUid === request?.driver?.uid
        ? request.driver.photoUrl
        : null;
  const participantAvatar = resolveAvatarUrl(
    otherParticipant?.photoUrl ??
      requestParticipantAvatar ??
      conversation?.avatarUrl,
  );
  const effectiveRequestUid = requestUid || conversation?.requestId || "";
  const canSubmitDeliveryProof = Boolean(
    deliveryProofAction &&
      request &&
      currentUserUid &&
      request.driver?.uid === currentUserUid &&
      request.status.trim().toLowerCase() === "delivering",
  );
  const requestActions = useChatRequestActions({
    requestUid: effectiveRequestUid,
    onOfferAction,
    onOrderAction,
    onConfirmDelivery,
    onDeliveryConfirmed,
    setDialog,
    setError: interactions.setError,
  });
  const requestStatusTimestamps = getRequestStatusTimestamps(
    request,
    messages,
  );

  const handlePullRefresh = async () => {
    if (isPullRefreshInProgress.current || !conversationId) return;

    isPullRefreshInProgress.current = true;
    setIsPullRefreshing(true);
    try {
      const result = await refetch();
      if (result.isError) {
        interactions.setError(
          result.error instanceof Error
            ? result.error.message
            : "Unable to refresh this conversation.",
        );
      }
    } finally {
      isPullRefreshInProgress.current = false;
      setIsPullRefreshing(false);
    }
  };

  const handleSendMessage = async () => {
    const content = messageText.trim();
    if (!content || !conversationId) return;

    interactions.setError("");
    const finish = startPreview({
      type: "text",
      text: content,
      replyToUid: replyTo?.id ?? null,
      mediaUrl: null,
    });
    setMessageText("");
    setReplyTo(null);
    try {
      const sent = await sendMessage.mutateAsync({
        content,
        type: "text",
        replyToUid: replyTo?.id,
      });
      finish(sent);
    } catch (failure) {
      finish();
      setMessageText((draft) => draft ? messageText + "\n" + draft : messageText);
      setReplyTo((current) => current ?? replyTo);
      interactions.setError(
        failure instanceof Error
          ? failure.message
          : "Unable to send your message. Please try again.",
      );
    }
  };

  return (
    <View
      style={[styles.screen, { paddingTop: getTopSafeAreaInset(insets.top) }]}
    >
      <ChatDetailHeader
        isRequest={isRequest}
        conversation={conversation}
        request={request}
        statusTimestamps={requestStatusTimestamps}
        compact={isKeyboardActive}
        profile={profile}
        participantName={participantName}
        participantAvatar={participantAvatar}
        contextTitle={contextTitle}
        selectedCount={selectedMessageIds.length}
        isDeleting={interactions.isDeletingMessages}
        onBack={() => router.back()}
        onCancelSelection={() => setSelectedMessageIds([])}
        onDeleteSelected={interactions.confirmDeleteMessages}
        onOptions={() => {
          Keyboard.dismiss();
          setOptionsOpen(true);
        }}
      />
      {showReactionPicker ? (
        <SelectedMessageReactions
          disabled={interactions.isReactingToMessages}
          onReact={interactions.reactToSelectedMessages}
        />
      ) : null}

      <ChatMessagesPanel
        isRequest={isRequest}
        messages={visibleMessages}
        conversationId={conversation?.msgId ?? conversationId}
        currentUserUid={currentUserUid}
        participantName={participantName}
        participantAvatar={participantAvatar}
        requestUid={effectiveRequestUid}
        requesterUid={requesterUid}
        orderDriverUid={orderDriverUid}
        requestOffers={requestOffers}
        tripOrder={tripOrder}
        respondingOffer={respondingOffer}
        respondingOrder={respondingOrder}
        canConfirmDelivery={Boolean(
          requesterUid && currentUserUid === requesterUid,
        )}
        isConfirmingDelivery={isConfirmingDelivery}
        deliveryConfirmed={requestActions.deliveryConfirmed}
        onOfferAction={requestActions.onOfferAction}
        onOrderAction={requestActions.onOrderAction}
        onConfirmDelivery={requestActions.onConfirmDelivery}
        selectedMessageIds={selectedMessageIds}
        selectionMode={selectedMessageIds.length > 0}
        isLoading={isLoading}
        refreshing={isPullRefreshing}
        onRefresh={() => void handlePullRefresh()}
        isError={isError}
        error={error}
        onRetry={() => refetch()}
        onMessagePress={interactions.handleMessagePress}
        onMessageLongPress={interactions.handleMessageLongPress}
        onMessageDoubleTap={interactions.handleMessageDoubleTap}
        onMessageSwipeReply={setReplyTo}
        onInteractionAreaTouch={interactions.dismissReactionPicker}
      />

      <KeyboardStickyView
        offset={{ closed: 0, opened: 0 }}
        style={styles.composerSticky}
      >
        <ChatComposer
          messageText={messageText}
          onMessageTextChange={setMessageText}
          onSend={handleSendMessage}
          isSending={sendMessage.isPending}
          enabled={Boolean(conversationId)}
          error={interactions.error}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          bottomPadding={isKeyboardActive ? 8 : Math.max(insets.bottom, 8)}
          onPickImage={media.pickImage}
          onTakePhoto={media.takePhoto}
          onPickAudioFile={media.pickAudioFile}
          onSubmitDeliveryProof={
            canSubmitDeliveryProof
              ? () => setDeliveryProofSheetVisible(true)
              : undefined
          }
          onVoiceMessage={media.stopAndSendVoiceRecording}
          isRecording={media.isRecording}
          isMediaBusy={media.isUploading}
          recordingDuration={media.recordingDuration}
        />
      </KeyboardStickyView>
      {optionsOpen && (
        <ConversationDrawer
          name={participantName}
          tripStatus={currentUserUid && trip?.driver.uid === currentUserUid ? trip.status : undefined}
          availableSeats={trip?.availableSeats}
          requestStatus={currentUserUid && request?.driver?.uid === currentUserUid &&
            (!request.trip?.uid || trip?.driver.uid === currentUserUid) ? request.status : undefined}
          isUpdatingStatus={tripStatusMutation.isPending || requestStatusMutation.isPending}
          onUpdateStatus={async (status) => {
            const ownsTrip = Boolean(currentUserUid && trip?.driver.uid === currentUserUid);
            const ownsRequest = Boolean(currentUserUid && request?.driver?.uid === currentUserUid);
            if (!ownsTrip && (!ownsRequest || request?.trip?.uid)) return;
            try {
              if (trip && ownsTrip) {
                const orders = await tripService.listOrdersForTrip(trip.uid);
                const from = status === "shopping" ? "accepted" : "shopping";
                const active = orders.filter(order =>
                  ["accepted", "shopping", "delivering"].includes(order.status.trim().toLowerCase()));
                if (active.some(order => ![from, status].includes(order.status.trim().toLowerCase()))) {
                  showToast("Orders are at different stages. Update them before changing this status.");
                  return;
                }
                if (request && !orders.some(order => order.uid === request.uid)) {
                  showToast("This request was not found among the trip orders. Refresh and retry.");
                  return;
                }
                const eligible = orders.filter(order =>
                  order.status.trim().toLowerCase() === from);
                const results = await Promise.allSettled(eligible.map(order =>
                  requestService.updateRequestStatus(order.uid, status)));
                await Promise.all([
                  queryClient.invalidateQueries({ queryKey: tripOrderKeys.byTrip(trip.uid) }),
                  queryClient.invalidateQueries({ queryKey: ["requests"] }),
                ]);
                const updated = results.flatMap(result => result.status === "fulfilled" ? [result.value] : []);
                const messageFailures = await statusMessages.sendStatusMessages(updated, status, trip.uid);
                const failed = results.length - updated.length;
                if (failed) {
                  showToast(`${updated.length} orders updated, ${failed} failed. Trip status was not changed. Refresh and retry.`);
                  return;
                }
                try {
                  if (trip.status.toLowerCase() !== status) {
                    await tripStatusMutation.mutateAsync({ uid: trip.uid, payload: { status } });
                  }
                } catch (failure) {
                  showToast(`Orders updated, but the trip could not be updated: ${failure instanceof Error ? failure.message : "Please retry."}`);
                  return;
                }
                showToast(messageFailures.length
                  ? "Trip and orders updated, but some chat messages could not be sent."
                  : "Trip and eligible orders updated.", messageFailures.length ? undefined : { variant: "success" });
                return;
              }
              if (!request || !ownsRequest) return;
              if (request.status.toLowerCase() === status) {
                showToast("Request is already at this status.");
                return;
              }
              const updated = await requestStatusMutation.mutateAsync(status);
              try {
                await statusMessages.sendStatusMessage(updated, status, updated.trip?.uid);
                showToast("Request status updated and shared in chat.", { variant: "success" });
              } catch {
                showToast("Status updated, but the chat message could not be sent.");
              }
            } catch (failure) {
              showToast(failure instanceof Error ? failure.message : "Unable to update status.");
            }
          }}
          isDeleting={interactions.isDeletingConversation}
          onClose={() => setOptionsOpen(false)}
          onDelete={interactions.handleDeleteConversation}
        />
      )}
      <MessageDialog
        visible={dialog !== null}
        title={dialog?.title ?? ""}
        message={dialog?.message}
        actions={dialog?.actions ?? []}
        onDismiss={interactions.dismissDialog}
      />
      <RequestDeliveryProofSheet
        visible={isDeliveryProofSheetVisible}
        submissionState={deliveryProofAction?.submissionState ?? "idle"}
        preparedPhotoCount={deliveryProofAction?.preparedPhotoCount ?? 0}
        isSubmitting={deliveryProofAction?.isSubmitting ?? false}
        onClose={() => setDeliveryProofSheetVisible(false)}
        onSubmit={async (payload) => {
          if (!deliveryProofAction) {
            throw new Error("Delivery proof is unavailable in this conversation.");
          }
          await deliveryProofAction.onSubmit(payload);
          setDeliveryProofSheetVisible(false);
          showToast("Delivery proof was sent in the conversation.", {
            variant: "success",
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  composerSticky: {
    zIndex: 1,
  },
  screen: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
}));
