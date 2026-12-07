import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQueries } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { useToast } from "../../../shared/components/ToastProvider";
import { AppScreen } from "../../../shared/components/AppScreen";
import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { Button } from "../../../shared/components/Button";
import { SkeletonLoader } from "../../../shared/components/SkeletonLoader";
import { getRequestDetails } from "../../request/services/request.service";
import { useTripOrders } from "../hooks/useTripOrders";
import { shoppingChecklistStorage } from "../services/shoppingChecklistStorage";
import { TripShoppingListContent, type ShoppingOrder } from "../components/TripShoppingListContent";
import { useStoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";

export function TripShoppingScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { showToast } = useToast();
  const params = useLocalSearchParams<{ uid?: string }>();
  const tripUid = typeof params.uid === "string" ? params.uid : "";
  const storeImageMap = useStoreImageMap();
  const tripOrders = useTripOrders(tripUid);
  const acceptedOrders = (tripOrders.data ?? []).filter(
    (order) => order.status.trim().toLowerCase() === "accepted",
  );
  const orderDetails = useQueries({
    queries: acceptedOrders.map((order) => ({
      queryKey: ["requests", "details", order.uid],
      queryFn: () => getRequestDetails(order.uid),
      enabled: Boolean(order.uid),
    })),
  });

  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [isLoadingSavedItems, setIsLoadingSavedItems] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoadingSavedItems(true);
    setStorageError(null);
    shoppingChecklistStorage
      .getCheckedItems(tripUid)
      .then((savedItems) => {
        if (active) setCheckedItems(new Set(savedItems));
      })
      .catch((error: unknown) => {
        if (active) {
          setStorageError(
            error instanceof Error
              ? error.message
              : "Unable to load the saved shopping list.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoadingSavedItems(false);
      });
    return () => {
      active = false;
    };
  }, [tripUid]);

  const isLoadingDetails =
    tripOrders.isLoading || orderDetails.some((query) => query.isLoading);
  const detailsError =
    tripOrders.error ??
    orderDetails.find((query) => query.error)?.error ??
    null;
  const shoppingOrders: ShoppingOrder[] = acceptedOrders.flatMap(
    (order, index) => {
      const request = orderDetails[index]?.data;
      return request
        ? [
            {
              uid: order.uid,
              requesterName:
                request.requester.name ??
                request.requester.fName ??
                order.requester.name ??
                "Requester",
              request,
            },
          ]
        : [];
    },
  );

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
          <Text style={styles.headerTitle}>Shopping List</Text>
          <View style={styles.headerAction} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={tripUid ? (
            <AppRefreshControl
              refreshing={
                tripOrders.isRefetching ||
                orderDetails.some((query) => query.isRefetching)
              }
              onRefresh={() => {
                void tripOrders.refetch();
                orderDetails.forEach((query) => void query.refetch());
              }}
            />
          ) : undefined}
        >
          {isLoadingDetails || isLoadingSavedItems ? (
            <SkeletonLoader variant="list" rows={3} />
          ) : storageError ? (
            <View style={styles.state}>
              <Text style={styles.stateTitle}>Saved list unavailable</Text>
              <Text style={styles.stateText}>{storageError}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.back()}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Go back</Text>
              </Pressable>
            </View>
          ) : detailsError ? (
            <View style={styles.state}>
              <Text style={styles.stateTitle}>Could not load shopping list</Text>
              <Text style={styles.stateText}>
                {detailsError instanceof Error
                  ? detailsError.message
                  : "Order details are unavailable."}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void tripOrders.refetch();
                  orderDetails.forEach((query) => void query.refetch());
                }}
                style={styles.retryButton}
              >
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : shoppingOrders.length === 0 ? (
            <View style={styles.state}>
              <Text style={styles.stateTitle}>No accepted orders yet</Text>
              <Text style={styles.stateText}>
                Accepted order items will appear here for shopping.
              </Text>
            </View>
          ) : (
            <TripShoppingListContent
              orders={shoppingOrders}
              storeImageMap={storeImageMap}
              checkedItems={checkedItems}
              onToggleItem={toggleItem}
            />
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Save"
            loading={isSaving}
            disabled={isLoadingDetails || isLoadingSavedItems || Boolean(storageError)}
            onPress={() => void saveChecklist()}
            style={styles.saveButton}
          />
          <View style={styles.buttonIcon}>
            <MaterialCommunityIcons
              name="content-save-outline"
              size={18}
              color={theme.colors.onPrimary}
            />
          </View>
        </View>
      </View>
    </AppScreen>
  );

  function toggleItem(itemKey: string) {
    setCheckedItems((current) => {
      const next = new Set(current);
      if (next.has(itemKey)) next.delete(itemKey);
      else next.add(itemKey);
      return next;
    });
  }

  async function saveChecklist() {
    if (!tripUid || isSaving || isLoadingSavedItems || storageError) return;
    setIsSaving(true);
    try {
      await shoppingChecklistStorage.saveCheckedItems(
        tripUid,
        Array.from(checkedItems),
      );
      showToast("Shopping checklist saved.", { variant: "success" });
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Unable to save the shopping checklist.",
      );
    } finally {
      setIsSaving(false);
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
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
    paddingTop: theme.spacing.sm,
  },
  orderList: {
    gap: theme.spacing.md,
  },
  orderCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    overflow: "hidden",
    paddingHorizontal: theme.spacing.sm,
  },
  requesterHeader: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  requesterIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  requesterInfo: {
    flex: 1,
    gap: 2,
  },
  requesterLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  requesterName: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
  itemsCount: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  storeHeader: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  storeName: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  itemRow: {
    alignItems: "center",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 54,
    paddingVertical: theme.spacing.xs,
  },
  checkbox: {
    alignItems: "center",
    borderColor: theme.colors.muted,
    borderRadius: 4,
    borderWidth: 1,
    height: 20,
    justifyContent: "center",
    width: 20,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primaryAccent,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  itemChecked: {
    textDecorationLine: "line-through",
    color: theme.colors.muted,
  },
  itemDescription: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  itemPrice: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  footer: {
    backgroundColor: theme.colors.background,
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    paddingBottom: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
  },
  saveButton: {
    minHeight: 48,
  },
  buttonIcon: {
    alignItems: "center",
    height: 48,
    justifyContent: "center",
    left: theme.spacing.lg,
    pointerEvents: "none",
    position: "absolute",
    top: theme.spacing.sm,
    width: 22,
  },
  state: {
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
    padding: theme.spacing.xs,
  },
  retryText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
}));
