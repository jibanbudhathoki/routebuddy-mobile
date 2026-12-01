import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useUnistyles } from "react-native-unistyles";
import { useQueryClient } from "@tanstack/react-query";

import { AppScreen } from "../../../shared/components/AppScreen";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { useToast } from "../../../shared/components/ToastProvider";
import {
  messageKeys,
  useCreateConversation,
} from "../../messages/hooks/useMessages";
import { messageService } from "../../messages/services/messageService";
import { createRequestOfferMessage } from "../../messages/utils/requestOfferMessage";
import { useSubmitRequestOffer } from "../hooks/useRequestOffers";
import { RequestContactOptionsModal } from "../components/RequestContactOptionsModal";
import { RequestDetailsOverview } from "../components/RequestDetailsOverview";
import { RequestDetailsSummary } from "../components/RequestDetailsSummary";
import { MarketplaceRequestItems } from "../components/MarketplaceRequestItems";
import { SendRequestOfferModal } from "../components/SendRequestOfferModal";
import { useRequestDetails } from "../hooks/useRequestDetails";
import { styles } from "./marketplaceRequestDetailsScreen.styles";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { useMarketplaceRequestDetailsActions } from "../hooks/useMarketplaceRequestDetailsActions";
import { useCurrentUserUid } from "../../auth/hooks/useCurrentUserUid";

export function MarketplaceRequestDetailsScreen() {
  const router = useRouter();
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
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
  const { data: request, error, isLoading, refetch } = useRequestDetails(requestUid);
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
  const firstStoreName = request?.stores?.[0]?.name;
  const title = firstStoreName
    ? `${firstStoreName} Items`
    : "Request Items";

  useEffect(() => {
    if (currentUserError) {
      showToast("Unable to verify ownership. Request actions are disabled.");
    }
  }, [currentUserError, showToast]);

  return (
    <AppScreen>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.headerAction}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={25}
              color={theme.colors.text}
            />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Share request"
              accessibilityState={{ disabled: !request }}
              disabled={!request}
              onPress={() => void shareRequest()}
              style={styles.headerAction}
            >
              <MaterialCommunityIcons
                name="share-variant-outline"
                size={20}
                color={theme.colors.text}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close request details"
              onPress={() => router.back()}
              style={styles.headerAction}
            >
              <MaterialCommunityIcons
                name="close"
                size={21}
                color={theme.colors.text}
              />
            </Pressable>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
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
              <RequestDetailsOverview
                request={request}
                storeImageMap={storeImageMap}
              />
              <MarketplaceRequestItems
                request={request}
                storeImageMap={storeImageMap}
              />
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
                ? `Your offer was submitted, but its message could not be sent: ${failure.message}`
                : "Your offer was submitted, but its message could not be sent.",
            );
          }
        }}
      />
    </AppScreen>
  );

}
