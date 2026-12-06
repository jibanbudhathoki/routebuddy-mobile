import { ScrollView, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { AppRefreshControl } from "../../../shared/components/AppRefreshControl";
import { RouteDetailsCard } from "../../../shared/components/RouteDetailsCard";
import { StoreListCard } from "../../../shared/components/StoreListCard";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import { MarketplaceRequestItems } from "../../request/components/MarketplaceRequestItems";
import { useRequestRouteLocations } from "../../request/hooks/useRequestRouteLocations";
import { RequesterAvatar } from "./TripOrdersSection";
import { styles } from "./tripOrderDetailsScreen.styles";
import type { RequestDetailsResponse } from "../../request/types/request";
import { RequestStatusTimeline } from "../../request/components/RequestStatusTimeline";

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
      <View style={styles.requesterCard}>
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
      </View>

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
            <View style={styles.person}>
              <RequesterAvatar
                name={driverName}
                photoUrl={order.driver?.photoUrl ?? null}
              />
              <Text style={styles.personName}>{driverName}</Text>
            </View>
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
  if (value == null || value === "") return "-";
  return typeof value === "number" ? `CAD ${value.toFixed(2)}` : value;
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
