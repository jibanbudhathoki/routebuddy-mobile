import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";

interface RequestTripPreviewCardProps {
  storeName: string;
  storeImage?: string | null;
  routeText: string;
  neededBy?: string;
  latestDeliveryTime?: string;
}

export function RequestTripPreviewCard({
  storeName,
  storeImage,
  routeText,
  neededBy,
  latestDeliveryTime,
}: RequestTripPreviewCardProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.card}>
      <StoreLogo
        imageUrl={storeImage}
        name={storeName}
        size={70}
        fallbackBackgroundColor={theme.colors.request}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {storeName} Run
        </Text>
        <Text style={styles.route} numberOfLines={1}>
          {routeText}
        </Text>
        <View style={styles.details}>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons
              name="calendar-outline"
              size={14}
              color={styles.detailText.color}
            />
            <Text style={styles.detailText}>{formatDate(neededBy)}</Text>
          </View>
          <Text style={styles.divider}>|</Text>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={14}
              color={styles.detailText.color}
            />
            <Text style={styles.detailText}>
              Delivery by {formatTime(latestDeliveryTime)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function formatDate(dateValue?: string) {
  if (!dateValue) return "Not selected";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? "Not selected"
    : date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function formatTime(dateValue?: string) {
  if (!dateValue) return "Not selected";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? "Not selected"
    : date.toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      });
}

const styles = StyleSheet.create((theme) => ({
  card: {
    flexDirection: "row",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.xl,
    marginTop: theme.spacing.md,
  },
  info: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
    marginLeft: theme.spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: 4,
  },
  route: {
    fontSize: 13,
    color: theme.colors.text,
    marginBottom: 8,
  },
  details: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    rowGap: theme.spacing.xs,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailText: {
    fontSize: 12,
    color: theme.colors.muted,
    marginLeft: 4,
  },
  divider: {
    fontSize: 12,
    color: theme.colors.border,
    marginHorizontal: theme.spacing.sm,
  },
}));
