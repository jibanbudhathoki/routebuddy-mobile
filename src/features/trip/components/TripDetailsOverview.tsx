import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { SharedTripDetails, TripDetailsResponse } from "../types/trip";
import { formatTripDepartureDate } from "../utils/tripDate";
import { formatApiTime, formatLocation } from "./MarketplaceTripOverview";
import { TripDetailsProgress } from "./TripDetailsProgress";

export function TripDetailsOverview({
  trip,
}: {
  trip: TripDetailsResponse | SharedTripDetails;
}) {
  const { theme } = useUnistyles();
  const status = trip.status.trim().replace(/[_-]+/g, " ").toUpperCase();
  const origin = formatLocation(trip.originAddress) || trip.origin;
  const destination =
    formatLocation(trip.destinationAddress) || trip.destination;

  return (
    <View style={styles.container}>
      <View style={styles.summaryRow}>
        <Text style={styles.statusBadge}>{status}</Text>
        <Text style={styles.earningsLabel}>Estimated Earnings</Text>
      </View>

      <View style={styles.routeEarningsRow}>
        <View style={styles.routeRow}>
          <Text style={styles.route} numberOfLines={1}>
            {origin}
          </Text>
          <MaterialCommunityIcons
            name="arrow-right"
            size={16}
            color={theme.colors.text}
          />
          <Text style={styles.route} numberOfLines={1}>
            {destination}
          </Text>
        </View>
        <Text style={styles.earningsValue} numberOfLines={1}>
          {trip.price ?? "-"}
        </Text>
      </View>

      <View style={styles.scheduleEarningsRow}>
        <View style={styles.scheduleRow}>
          <View style={styles.scheduleItem}>
            <MaterialCommunityIcons
              name="calendar-blank-outline"
              size={13}
              color={theme.colors.text}
            />
            <Text style={styles.scheduleText} numberOfLines={1}>
              {formatTripDepartureDate(trip.departureAt)}
            </Text>
          </View>
          <View style={styles.scheduleSeparator} />
          <View style={styles.scheduleItem}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={13}
              color={theme.colors.text}
            />
            <Text style={styles.scheduleText} numberOfLines={1}>
              Delivery by {formatApiTime(trip.deliveryLatestBy)}
            </Text>
          </View>
        </View>
        <View style={styles.earningsNoteRow}>
          <Text style={styles.earningsNote}>Includes 15% fee</Text>
          <MaterialCommunityIcons
            name="information-outline"
            size={11}
            color={theme.colors.muted}
          />
        </View>
      </View>

      <TripDetailsProgress trip={trip} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.spacing.sm,
  },
  summaryRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statusBadge: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    color: theme.colors.onPrimary,
    fontSize: theme.typography.compact,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
  },
  earningsLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "right",
  },
  earningsValue: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "800",
    textAlign: "right",
    width: 96,
  },
  earningsNote: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  earningsNoteRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
  },
  routeEarningsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  routeRow: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: theme.spacing.sm,
    minWidth: 0,
  },
  route: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.bodySmall,
    fontWeight: "700",
  },
  scheduleEarningsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "space-between",
  },
  scheduleRow: {
    alignItems: "center",
    flexDirection: "row",
    flex: 1,
    gap: theme.spacing.xs,
    minWidth: 0,
  },
  scheduleItem: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: 4,
  },
  scheduleText: {
    color: theme.colors.muted,
    flexShrink: 1,
    fontSize: theme.typography.caption,
  },
  scheduleSeparator: {
    backgroundColor: theme.colors.border,
    height: 14,
    marginHorizontal: theme.spacing.xs,
    width: 1,
  },
}));
