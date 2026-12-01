import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { MyRequestListItem } from "../types/request";

import { styles } from "./MyRequestCard.styles";
interface MyRequestCardProps {
  request: MyRequestListItem;
  storeImageUrl?: string | null;
  onViewDetails: (request: MyRequestListItem) => void;
  onPayPending: (request: MyRequestListItem) => void;
}

export function MyRequestCard({
  request,
  storeImageUrl,
  onViewDetails,
  onPayPending,
}: MyRequestCardProps) {
  const { theme } = useUnistyles();
  const stores = request.stores ?? [];
  const neededDate = formatDate(request.neededBy);
  const neededTime = formatTime(request.neededBy);
  const totalCost = request.totalCost ?? "-";
  const isPaymentPending = request.status.toLowerCase() === "pending";
  const status = isPaymentPending
    ? "PAYMENT PENDING"
    : request.status.replace(/[_-]+/g, " ").toUpperCase();

  return (
    <View style={styles.card}>
      <View style={styles.summary}>
        <StoreLogo
          imageUrl={storeImageUrl}
          name={stores[0] ?? "Store"}
          size={38}
          fallbackBackgroundColor={theme.colors.request}
        />
        <View style={styles.requestInfo}>
          <View style={styles.routeRow}>
            <Text style={styles.location} numberOfLines={1}>
              {request.origin || request.deliveryCity}
            </Text>
            <MaterialCommunityIcons
              name="arrow-right"
              size={15}
              color={theme.colors.request}
            />
            <Text style={styles.location} numberOfLines={1}>
              {request.destination || request.deliveryCity}
            </Text>
          </View>
          <View style={styles.dateRow}>
            <MaterialCommunityIcons
              name="calendar-blank-outline"
              size={13}
              color={theme.colors.request}
            />
            <Text style={styles.dateText}>{neededDate}</Text>
            <MaterialCommunityIcons
              name="clock-outline"
              size={13}
              color={theme.colors.request}
            />
            <Text style={styles.dateText}>{neededTime}</Text>
          </View>
        </View>
        <Text numberOfLines={1} style={styles.statusBadge}>
          {status}
        </Text>
      </View>

      <View style={styles.metadata}>
        <View style={styles.metadataItem}>
          <MaterialCommunityIcons
            name="store-outline"
            size={14}
            color={theme.colors.request}
          />
          <Text style={styles.metadataText} numberOfLines={1}>
            {stores[0] ?? "No stores"}
            {stores.length > 1 ? ` +${stores.length - 1}` : ""}
          </Text>
        </View>
        <View style={styles.metadataDivider} />
        <View style={styles.metadataItem}>
          <MaterialCommunityIcons
            name="account-outline"
            size={14}
            color={theme.colors.request}
          />
          <Text style={styles.metadataText} numberOfLines={1}>
            {request.driver?.name ?? "Driver pending"}
          </Text>
        </View>
        <View style={styles.metadataDivider} />
        <View style={styles.metadataItem}>
          <MaterialCommunityIcons
            name="calendar-clock-outline"
            size={14}
            color={theme.colors.request}
          />
          <Text style={styles.metadataText} numberOfLines={1}>
            By {formatDate(request.latestDeliveryBy)}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.cost}>
          <Text style={styles.costLabel}>Total</Text>
          <Text style={styles.costValue} numberOfLines={1}>
            {totalCost}
          </Text>
        </View>
        <View style={styles.actions}>
          {isPaymentPending ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Complete payment"
              onPress={() => onPayPending(request)}
              style={styles.payButton}
            >
              <MaterialCommunityIcons
                name="credit-card-outline"
                size={14}
                color={theme.colors.onPrimary}
              />
              <Text style={styles.payButtonText} numberOfLines={1}>
                Complete Payment
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => onViewDetails(request)}
            style={styles.detailsButton}
          >
            <Text style={styles.detailsText} numberOfLines={1}>
              Request Details
            </Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={15}
              color={theme.colors.onPrimary}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}
