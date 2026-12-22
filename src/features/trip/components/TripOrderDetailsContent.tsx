import { ScrollView, Text, View } from "react-native";
import { PublicProfileLink } from "../../profile/components/PublicProfileLink";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { RouteDetailsCard } from "../../../shared/components/RouteDetailsCard";
import { StoreListCard } from "../../../shared/components/StoreListCard";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { formatCurrencyAmount } from "../../../shared/utils/formatCurrencyAmount";
import { MarketplaceRequestItems } from "../../request/components/MarketplaceRequestItems";
import { useRequestRouteLocations } from "../../request/hooks/useRequestRouteLocations";
import { RequestStatusTimeline } from "../../request/components/RequestStatusTimeline";
import { RequesterAvatar } from "./TripOrdersSection";
import type { RequestDetailsResponse } from "../../request/types/request";

export function TripOrderDetailsContent({
  order,
  storeImageMap,
  refreshing,
  onRefresh,
}: {
  order: RequestDetailsResponse;
  storeImageMap?: StoreImageMap;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const { theme } = useUnistyles();
  const requesterName =
    order.requester.name ?? order.requester.fName ?? "Requester";
  const driverName = order.driver?.name;
  const origin = order.trip?.origin ?? order.origin ?? "Location unavailable";
  const destination =
    order.trip?.destination ?? order.destination ?? "Location unavailable";
  const routeLocations = useRequestRouteLocations(
    order,
    origin,
    destination,
  );

  return (
    <ScrollView
      style={styles.contentScroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <AppRefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <PublicProfileLink
        uid={order.requester.uid}
        role="requester"
        name={requesterName}
        style={styles.requesterCard}
      >
        <RequesterAvatar
          name={requesterName}
          photoUrl={order.requester.photoUrl ?? null}
        />
        <View style={styles.personInfo}>
          <Text style={styles.eyebrow}>REQUESTER</Text>
          <Text numberOfLines={1} style={styles.personName}>
            {requesterName}
          </Text>
        </View>
      </PublicProfileLink>

      <RouteDetailsCard
        from={{ location: routeLocations.origin }}
        to={{ location: routeLocations.destination }}
        markerColor={theme.colors.request}
      />

      <RequestStatusTimeline request={order} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order details</Text>
        <View style={styles.card}>
          <DetailRow label="Needed by" value={formatDate(order.neededBy)} />
          <DetailRow
            label="Latest delivery"
            value={formatDate(order.latestDeliveryBy)}
          />
          <DetailRow
            label="Delivery address"
            value={formatDeliveryAddress(order.deliveryAddress, order)}
            last
          />
        </View>
      </View>

      <StoreListCard
        stores={order.stores.map((store) => ({
          uid: store.uid,
          name: store.name,
          imageUrl: storeImageMap?.byUid.get(store.uid),
        }))}
      />
      <MarketplaceRequestItems request={order} showSubtotal={false} />

      {order.notes?.trim() ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Special instructions</Text>
          <View style={styles.card}>
            <Text style={styles.notes}>{order.notes}</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment summary</Text>
        <View style={styles.card}>
          <CostRow label="Items subtotal" value={order.itemSubtotal} />
          <CostRow label="Service fee" value={order.serviceFee} />
          <CostRow label="Driver fee" value={order.driverFee} />
          <CostRow label="Platform fee" value={order.platformFee} />
          <CostRow label="Tax" value={order.tax} />
          <CostRow label="Total" value={order.total} total />
        </View>
      </View>

      {driverName ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Driver</Text>
          <View style={styles.card}>
            <PublicProfileLink
              uid={order.driver?.uid}
              role="driver"
              name={driverName}
              style={styles.person}
            >
              <RequesterAvatar
                name={driverName}
                photoUrl={order.driver?.photoUrl ?? null}
              />
              <Text style={styles.personName}>{driverName}</Text>
            </PublicProfileLink>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

function DetailRow({
  label,
  value,
  last = false,
}: {
  label: string;
  value?: string;
  last?: boolean;
}) {
  if (!value) return null;
  return (
    <View style={[styles.detailRow, !last && styles.detailDivider]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function CostRow({
  label,
  value,
  total = false,
}: {
  label: string;
  value?: string | number | null;
  total?: boolean;
}) {
  if (value == null) return null;
  return (
    <View style={[styles.costRow, total && styles.totalRow]}>
      <Text style={total ? styles.totalLabel : styles.detailLabel}>{label}</Text>
      <Text style={total ? styles.totalValue : styles.detailValue}>
        {formatMoney(value)}
      </Text>
    </View>
  );
}

function formatMoney(value?: string | number | null) {
  return formatCurrencyAmount(value) ?? "-";
}

function formatDate(value?: string) {
  if (!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function formatDeliveryAddress(
  address: string | null | undefined,
  order: RequestDetailsResponse,
) {
  const safeAddress = address?.trim() ?? "";
  const isAddressId = /^address[_-]/i.test(safeAddress);
  if (safeAddress && !isAddressId) return safeAddress;

  return [
    order.deliveryLocation.city.name,
    order.deliveryLocation.province.name,
    order.deliveryLocation.country.name,
  ]
    .filter(Boolean)
    .join(", ");
}

const styles = StyleSheet.create((theme) => ({
  content: {
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.lg,
  },
  contentScroll: {
    flex: 1,
  },
  requesterCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  personInfo: {
    flex: 1,
    gap: 3,
  },
  eyebrow: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  personName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  section: {
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
  },
  detailRow: {
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
  },
  detailDivider: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  detailLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  detailValue: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  person: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  notes: {
    color: theme.colors.text,
    fontSize: theme.typography.bodySmall,
    lineHeight: 18,
    paddingVertical: theme.spacing.sm,
  },
  costRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: theme.spacing.sm,
  },
  totalRow: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
    marginTop: theme.spacing.xs,
  },
  totalLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  totalValue: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
}));
