import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { AppScreen } from "../../../shared/components/AppScreen";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { Button } from "../../../shared/components/Button";
import { ConfirmationDialog } from "../../../shared/components/ConfirmationDialog";
import { useToast } from "../../../shared/components/ToastProvider";
import { useCreateConversation } from "../../messages/hooks/useMessages";
import { MarketplaceRequestOverview } from "../components/MarketplaceRequestOverview";
import { MarketplaceRequestInformation } from "../components/MarketplaceRequestInformation";
import { MarketplaceRequestRouteCard } from "../components/MarketplaceRequestRouteCard";
import { RequestOptionsSheet } from "../components/RequestOptionsSheet";
import { RequestDetailsSummary } from "../components/RequestDetailsSummary";
import { RequestAssignedDriver } from "../components/RequestAssignedDriver";
import { RequestOffersList } from "../components/RequestOffersList";
import { RequestStatusTimeline } from "../components/RequestStatusTimeline";
import { MarketplaceRequestItems } from "../components/MarketplaceRequestItems";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { ReportRequestIssueDialog } from "../components/ReportRequestIssueDialog";
import { useRespondToRequestOffer } from "../hooks/useRequestOffers";
import {
  useCancelRequest,
  useDeleteRequest,
  useReportRequestIssue,
} from "../hooks/useRequestActions";
import { useRequestDetails } from "../hooks/useRequestDetails";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { useRequestDetailsActions } from "../hooks/useRequestDetailsActions";

type RequestConfirmation = "cancel" | "delete" | null;

export function RequestDetailsScreen() {
  const router = useRouter();
  const { uid } = useLocalSearchParams<{ uid?: string }>();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
  const [showOptions, setShowOptions] = useState(false);
  const [showIssueReport, setShowIssueReport] = useState(false);
  const [confirmation, setConfirmation] = useState<RequestConfirmation>(null);
  const createConversation = useCreateConversation();
  const requestUid = typeof uid === "string" ? uid : "";
  const {
    data: request,
    error,
    isLoading,
    isRefetching,
    refetch,
  } = useRequestDetails(requestUid);
  const storeImageMap = useStoreImageMap();
  const respondToOffer = useRespondToRequestOffer(requestUid);
  const cancelRequest = useCancelRequest(requestUid);
  const deleteRequest = useDeleteRequest(requestUid);
  const reportIssue = useReportRequestIssue(requestUid);
  const { shareRequest, handleMessageDriver } =
    useRequestDetailsActions(request, createConversation, showToast);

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
              color={theme.colors.requestAccent}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Request Details</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Request options"
            accessibilityState={{ disabled: !request }}
            disabled={!request}
            onPress={() => setShowOptions(true)}
            style={styles.headerAction}
          >
            <MaterialCommunityIcons
              name="dots-horizontal"
              size={22}
              color={theme.colors.requestAccent}
            />
          </Pressable>
        </View>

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
            <SkeletonLoader variant="detail" rows={4} />
          ) : error || !request ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Could not load request details</Text>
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
              {request.status.toLowerCase() === "accepted" && request.driver ? (
                <RequestAssignedDriver driver={request.driver} />
              ) : null}
              <RequestOffersList
                offers={request.offers ?? []}
                requestStatus={request.status}
                respondingOfferUid={
                  respondToOffer.isPending
                    ? respondToOffer.variables?.offerUid
                    : undefined
                }
                respondingAction={
                  respondToOffer.isPending
                    ? respondToOffer.variables?.action
                    : undefined
                }
                onAction={(offerUid, action) =>
                  respondToOffer.mutate({ offerUid, action }, {
                    onSuccess: () =>
                      showToast(
                        action === "accept" ? "Offer accepted." : "Offer rejected.",
                      ),
                    onError: (failure) =>
                      showToast(
                        failure instanceof Error
                          ? failure.message
                          : `Unable to ${action} this offer.`,
                      ),
                  })
                }
              />
              <MarketplaceRequestItems request={request} />
              <RequestDetailsSummary request={request} />
            </View>
          )}
        </ScrollView>

        {request?.driver?.uid ? (
          <View style={styles.footer}>
            <Button
              title="Message Driver"
              loading={createConversation.isPending}
              style={styles.messageButton}
              onPress={() => void handleMessageDriver()}
            />
          </View>
        ) : null}
      </View>
      <RequestOptionsSheet
        visible={showOptions}
        isCancelling={cancelRequest.isPending}
        isDeleting={deleteRequest.isPending}
        isReportingIssue={reportIssue.isPending}
        canCancel={
          request
            ? ["pending", "open"].includes(request.status.toLowerCase())
            : false
        }
        onClose={() => setShowOptions(false)}
        onShare={() => {
          setShowOptions(false);
          void shareRequest();
        }}
        onCancelRequest={() => {
          setShowOptions(false);
          setConfirmation("cancel");
        }}
        onDeleteRequest={() => {
          setShowOptions(false);
          setConfirmation("delete");
        }}
        onReportIssue={() => {
          setShowOptions(false);
          setShowIssueReport(true);
        }}
      />
      <ReportRequestIssueDialog
        visible={showIssueReport}
        isSubmitting={reportIssue.isPending}
        onClose={() => setShowIssueReport(false)}
        onSubmit={(message) =>
          reportIssue.mutate(message, {
            onSuccess: (response) => {
              setShowIssueReport(false);
              showToast(response.message || "Issue reported successfully.", {
                variant: "success",
              });
            },
            onError: (failure) =>
              showToast(
                failure instanceof Error
                  ? failure.message
                  : "Unable to report this issue.",
                { title: "Issue report failed", variant: "error" },
              ),
          })
        }
      />
      <ConfirmationDialog
        visible={confirmation !== null}
        title={confirmation === "cancel" ? "Cancel this request?" : "Delete this request?"}
        message={
          confirmation === "cancel"
            ? "This request can only be cancelled before a driver accepts it."
            : "This will hide and cancel the request. This action cannot be undone."
        }
        icon={confirmation === "cancel" ? "cancel" : "delete-outline"}
        confirmLabel={
          confirmation === "cancel" ? "Cancel Request" : "Delete Request"
        }
        cancelLabel="Keep Request"
        isLoading={cancelRequest.isPending || deleteRequest.isPending}
        destructive
        onCancel={() => setConfirmation(null)}
        onConfirm={performConfirmation}
      />
    </AppScreen>
  );

  function performConfirmation() {
    if (confirmation === "cancel") {
      cancelRequest.mutate(undefined, {
        onSuccess: (response) => {
          setConfirmation(null);
          showToast(response.message || "Request cancelled.", {
            variant: "success",
          });
        },
        onError: (failure) =>
          showToast(
            failure instanceof Error
              ? failure.message
              : "Unable to cancel this request.",
          ),
      });
    } else if (confirmation === "delete") {
      deleteRequest.mutate(undefined, {
        onSuccess: (response) => {
          setConfirmation(null);
          showToast(response.message || "Request deleted.", {
            variant: "success",
          });
          router.back();
        },
        onError: (failure) =>
          showToast(
            failure instanceof Error
              ? failure.message
              : "Unable to delete this request.",
          ),
      });
    }
  }
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    height: 48,
    justifyContent: "space-between",
  },
  headerAction: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  content: {
    gap: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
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
    paddingTop: theme.spacing.sm,
  },
  messageButton: {
    backgroundColor: theme.colors.request,
  },
}));
