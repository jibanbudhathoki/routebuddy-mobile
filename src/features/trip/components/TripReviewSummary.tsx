import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { TripCreationFormData } from "../types/trip";
import { formatTripDepartureDate } from "../utils/tripDate";

type TripReviewSummaryProps = {
  trip: TripCreationFormData;
};

export function TripReviewSummary({ trip }: TripReviewSummaryProps) {
  const { theme } = useUnistyles();

  return (
    <>
      <Text style={styles.sectionTitle}>Trip Summary</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardHeaderLocation} numberOfLines={2}>
            {trip.originCityName || "Not set"}
          </Text>
          <MaterialCommunityIcons
            name="arrow-right"
            size={20}
            color={theme.colors.muted}
            style={styles.cardHeaderIcon}
          />
          <Text
            style={[styles.cardHeaderLocation, styles.destinationLocation]}
            numberOfLines={2}
          >
            {trip.destinationCityName || "Not set"}
          </Text>
        </View>

        <SummaryRow
          icon="calendar-blank-outline"
          label="Day of Departure"
          value={formatTripDepartureDate(trip.departureAt)}
        />
        <SummaryRow
          icon="clock-outline"
          label="Ordering Cut-off"
          value={formatDate(trip.orderCutoffAt)}
        />
        <SummaryRow
          icon="calendar-check-outline"
          label="Latest Delivery By"
          value={formatDate(trip.deliveryLatestBy)}
        />

        <View style={styles.divider} />

        <SummaryRow
          icon="shopping-outline"
          label="Store(s)"
          value={
            trip.stores?.length
              ? `${trip.stores.length} store(s) selected`
              : "None"
          }
        />
        <SummaryRow
          icon="map-marker-outline"
          label="From"
          value={trip.originCityName || "Not set"}
        />
        <SummaryRow
          icon="map-marker-outline"
          label="To"
          value={trip.destinationCityName || "Not set"}
        />
        <SummaryRow
          icon="account-group-outline"
          label="Maximum Number of Orders"
          sublabel="Maximum requests you can take"
          value={trip.capacity?.toString() || "Not set"}
        />
        <SummaryRow
          icon="cash"
          label="Trip Price"
          value={trip.price === undefined ? "-" : String(trip.price)}
        />
        <View style={styles.notesSection}>
          <View style={styles.summaryRowLeft}>
            <MaterialCommunityIcons
              name="file-document-outline"
              size={20}
              color={theme.colors.text}
              style={styles.summaryIcon}
            />
            <Text style={styles.summaryLabel}>
              Notes to Shoppers (Optional)
            </Text>
          </View>
          <Text style={styles.notesValue}>
            {trip.notes || "None"}
          </Text>
        </View>
      </View>
      <View style={styles.infoBanner}>
        <MaterialCommunityIcons
          name="information-outline"
          size={24}
          color={theme.colors.text}
          style={styles.infoIcon}
        />
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoTitle}>Looks good?</Text>
          <Text style={styles.infoText}>
            Once posted, shoppers in your area will see your trip and can place
            requests.
          </Text>
        </View>
      </View>
    </>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  sublabel,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
  sublabel?: string;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.summaryRow}>
      <View style={styles.summaryRowLeft}>
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={theme.colors.text}
          style={styles.summaryIcon}
        />
        <View style={styles.summaryRowDetails}>
          <Text style={styles.summaryLabel}>{label}</Text>
          {sublabel ? (
            <Text style={styles.summarySublabel}>{sublabel}</Text>
          ) : null}
        </View>
      </View>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function formatDate(dateStr?: string) {
  if (!dateStr) {
    return "Not set";
  }

  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return "Not set";
  }

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const styles = StyleSheet.create((theme) => ({
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    marginLeft: theme.spacing.xs,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  cardHeaderLocation: {
    flex: 1,
    minWidth: 0,
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
    lineHeight: 24,
  },
  destinationLocation: {
    textAlign: "right",
  },
  cardHeaderIcon: {
    marginHorizontal: theme.spacing.sm,
    flexShrink: 0,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.md,
  },
  summaryRowLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
    minWidth: 0,
    marginRight: theme.spacing.md,
  },
  summaryRowDetails: {
    flexShrink: 1,
    minWidth: 0,
  },
  summaryIcon: {
    marginTop: 2,
    marginRight: theme.spacing.sm,
    flexShrink: 0,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme.colors.muted,
    marginTop: 3,
    flexShrink: 1,
  },
  summarySublabel: {
    fontSize: 12,
    color: theme.colors.muted,
    marginTop: 2,
  },
  summaryValue: {
    flexShrink: 1,
    maxWidth: "45%",
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: "500",
    textAlign: "right",
    marginTop: 3,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: theme.colors.primarySoft,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  infoIcon: {
    marginTop: 1,
  },
  infoTextContainer: {
    flex: 1,
    minWidth: 0,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  notesSection: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  notesValue: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
    paddingLeft: 28,
  },
}));
