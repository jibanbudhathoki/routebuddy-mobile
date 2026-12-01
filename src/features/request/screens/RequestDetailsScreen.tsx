import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useState } from "react";
import { useUnistyles } from "react-native-unistyles";

import { AppScreen } from "../../../shared/components/AppScreen";
import { Button } from "../../../shared/components/Button";
import { ConfirmationDialog } from "../../../shared/components/ConfirmationDialog";
import { useToast } from "../../../shared/components/ToastProvider";
import { useCreateConversation } from "../../messages/hooks/useMessages";
import { styles } from "../components/requestDetailsScreen.styles";
import { RequestDetailsOverview } from "../components/RequestDetailsOverview";
import { RequestOptionsSheet } from "../components/RequestOptionsSheet";
import { RequestDetailsSummary } from "../components/RequestDetailsSummary";
import { RequestAssignedDriver } from "../components/RequestAssignedDriver";
import { RequestOffersList } from "../components/RequestOffersList";
import { RequestShoppingList } from "../components/RequestShoppingList";
import { RequestStatusTimeline } from "../components/RequestStatusTimeline";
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
  const { data: request, error, isLoading, refetch } = useRequestDetails(requestUid);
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
              color={theme.colors.request}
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
              color={theme.colors.request}
            />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => void refetch()}
              tintColor={theme.colors.request}
            />
          }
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
              <RequestDetailsOverview
                request={request}
                storeImageMap={storeImageMap}
              />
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
              <RequestStatusTimeline request={request} />
              <RequestShoppingList
                request={request}
                storeImageMap={storeImageMap}
              />
              <RequestDetailsSummary request={request} />
            </View>
          )}
        </ScrollView>

        {request ? (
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
