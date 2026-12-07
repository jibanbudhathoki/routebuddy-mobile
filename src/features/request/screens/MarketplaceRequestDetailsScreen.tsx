import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";
import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "../../../shared/api/apiClient";
import { AppScreen } from "../../../shared/components/AppScreen";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useToast } from "../../../shared/components/ToastProvider";
import { useUnreadNotificationCount } from "../../notifications/hooks/useNotifications";
import {
  messageKeys,
  useCreateConversation,
} from "../../messages/hooks/useMessages";
import { messageService } from "../../messages/services/messageService";
import { createRequestOfferMessage } from "../../messages/utils/requestOfferMessage";
import { useSubmitRequestOffer } from "../hooks/useRequestOffers";
import { MarketplaceRequestDetailsHeader } from "../components/MarketplaceRequestDetailsHeader";
import { MarketplaceRequestInformation } from "../components/MarketplaceRequestInformation";
import { MarketplaceRequestOverview } from "../components/MarketplaceRequestOverview";
import { MarketplaceRequestRouteCard } from "../components/MarketplaceRequestRouteCard";
import { RequestContactOptionsModal } from "../components/RequestContactOptionsModal";
import { RequestDetailsSummary } from "../components/RequestDetailsSummary";
import { MarketplaceRequestItems } from "../components/MarketplaceRequestItems";
import { RequestStatusTimeline } from "../components/RequestStatusTimeline";
import { SendRequestOfferModal } from "../components/SendRequestOfferModal";
import { useRequestDetails } from "../hooks/useRequestDetails";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { useMarketplaceRequestDetailsActions } from "../hooks/useMarketplaceRequestDetailsActions";
import { useCurrentUserUid } from "../../auth/hooks/useCurrentUserUid";

export function MarketplaceRequestDetailsScreen() {
  const router = useRouter();
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
  const unreadCount = useUnreadNotificationCount();
  const {
    uid: currentUserUid,
    isLoading: isLoadingCurrentUser,
    error: currentUserError,
  } = useCurrentUserUid();
  const queryClient = useQueryClient();
  const [contactOptionsVisible, setContactOptionsVisible] = useState(false);
  const [offerModalVisible, setOfferModalVisible] = useState(false);
  const createConversation = useCreateConversation();
  const requestUid = typeof uid === "string" ? uid : "";
  const submitOffer = useSubmitRequestOffer(requestUid);
  const {
    data: request,
    error,
    isLoading,
    isRefetching,
    refetch,
  } = useRequestDetails(requestUid);
  const storeImageMap = useStoreImageMap();
  const hasVerifiedCurrentUser = Boolean(
    currentUserUid && !isLoadingCurrentUser && !currentUserError,
  );
  const isOwner = Boolean(
    request?.requester.uid &&
      currentUserUid &&
      request.requester.uid === currentUserUid,
  );
  const { handleMessageRequester, shareRequest } =
    useMarketplaceRequestDetailsActions(request, createConversation, showToast);

  useEffect(() => {
    if (currentUserError) {
      showToast("Unable to verify ownership. Request actions are disabled.");
    }
  }, [currentUserError, showToast]);

  return (
    <AppScreen includeBottomSafeArea={false}>
      <View style={styles.screen}>
        <MarketplaceRequestDetailsHeader
          unreadCount={unreadCount}
          onBack={() => router.back()}
          onNotificationsPress={() => router.push("/notifications")}
          onSharePress={() => void shareRequest()}
          shareDisabled={!request}
        />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={requestUid ? (
            <AppRefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              color={theme.colors.requestAccent}
            />
          ) : undefined}
        >
          {isLoading ? (
            <SkeletonLoader variant="detail" rows={3} />
          ) : error || !request ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>
                Could not load request details
              </Text>
              <Text style={styles.stateText}>
                {error?.message ??
                  (requestUid
                    ? "Request details are unavailable."
                    : "Request ID is missing.")}
              </Text>
              {requestUid ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => refetch()}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <View style={styles.sections}>
              <MarketplaceRequestOverview
                request={request}
                storeImageMap={storeImageMap}
              />
              <MarketplaceRequestRouteCard
                request={request}
                storeImageMap={storeImageMap}
                afterRoute={<RequestStatusTimeline request={request} />}
              />
              <MarketplaceRequestInformation request={request} />
              <MarketplaceRequestItems request={request} />
              <RequestDetailsSummary request={request} />
            </View>
          )}
        </ScrollView>

        {request && !isLoading && !error && hasVerifiedCurrentUser ? (
          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (isOwner) {
                  router.push({
                    pathname: "/request-details",
                    params: { uid: request.uid },
                  });
                } else {
                  setContactOptionsVisible(true);
                }
              }}
              style={styles.messageButton}
            >
              <MaterialCommunityIcons
                name={isOwner ? "clipboard-text-outline" : "message-processing-outline"}
                size={19}
                color={theme.colors.onPrimary}
              />
              <Text style={styles.messageButtonText}>
                {isOwner ? "Manage request" : "Message Requester"}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
      <RequestContactOptionsModal
        visible={contactOptionsVisible && !isOwner}
        onClose={() => setContactOptionsVisible(false)}
        onMessage={() => {
          setContactOptionsVisible(false);
          void handleMessageRequester();
        }}
        onSendOffer={() => {
          setContactOptionsVisible(false);
          setOfferModalVisible(true);
        }}
      />
      <SendRequestOfferModal
        visible={offerModalVisible && !isOwner}
        latestDeliveryBy={request?.latestDeliveryBy ?? ""}
        isSubmitting={submitOffer.isPending}
        onClose={() => setOfferModalVisible(false)}
        onValidationError={(message) => {
          setOfferModalVisible(false);
          showToast(message);
        }}
        onSubmit={async (payload) => {
          if (!hasVerifiedCurrentUser) {
            showToast("Unable to verify ownership. The offer was not sent.");
            return;
          }
          if (isOwner) {
            showToast("You cannot make an offer on your own request.");
            return;
          }
          if (!request?.requester.uid) {
            showToast("Requester details are unavailable, so the offer cannot be sent.");
            return;
          }

          const offer = await submitOffer.mutateAsync(payload);
          setOfferModalVisible(false);

          try {
            const conversation = await createConversation.mutateAsync({
              requestId: request.uid,
              userId: request.requester.uid,
            });
            const proposedDate = new Date(
              offer.data.proposedLatestBy ?? payload.proposedLatestBy,
            );
            const proposedDateText = Number.isNaN(proposedDate.getTime())
              ? payload.proposedLatestBy
              : proposedDate.toLocaleString();
            const storeNames =
              request.stores?.map((store) => store.name).filter(Boolean).join(", ") ||
              "your requested items";
            const itemList = request.items
              ?.map((item) =>
                item.description
                  ? `• ${item.item} (${item.description})`
                  : `• ${item.item}`,
              )
              .join("\n");
            const offerMessage = [
              `Delivery offer for ${storeNames}`,
              `Proposed delivery by: ${proposedDateText}`,
              itemList ? `Requested items:\n${itemList}` : "",
              payload.message?.trim()
                ? `Driver's message: ${payload.message.trim()}`
                : "",
              "Use the buttons below to accept or reject this offer.",
            ]
              .filter(Boolean)
              .join("\n\n");

            await messageService.sendMessage(conversation.id, {
              content: createRequestOfferMessage(
                {
                  requestUid: request.uid,
                  offerUid: offer.data.uid,
                  proposedLatestBy:
                    offer.data.proposedLatestBy ?? payload.proposedLatestBy,
                  driverMessage:
                    offer.data.message?.trim() ||
                    payload.message?.trim() ||
                    "",
                },
                offerMessage,
              ),
              type: "text",
            });
            await queryClient.invalidateQueries({
              queryKey: messageKeys.conversations(),
            });
            await refetch();
            showToast("Your offer and message were sent to the requester.", {
              variant: "success",
            });
          } catch (failure) {
            showToast(
              failure instanceof Error
                ? failure instanceof ApiError
                  ? failure.message
                  : `Your offer was submitted, but its message could not be sent: ${failure.message}`
                : "Your offer was submitted, but its message could not be sent.",
            );
          }
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
  },
  content: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
  },
  sections: {
    gap: theme.spacing.sm,
  },
  stateCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  stateTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
    textAlign: "center",
  },
  stateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: theme.colors.request,
    borderRadius: theme.radius.sm,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  footer: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    paddingBottom: theme.spacing.xs,
    paddingTop: theme.spacing.xs,
  },
  messageButton: {
    alignItems: "center",
    backgroundColor: theme.colors.request,
    borderRadius: 6,
    flexDirection: "row",
    gap: theme.spacing.sm,
    height: 42,
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.65,
  },
  messageButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
}));
