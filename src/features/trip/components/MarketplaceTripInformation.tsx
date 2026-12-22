import { MaterialCommunityIcons } from "@expo/vector-icons";
import { PublicProfileLink } from "../../profile/components/PublicProfileLink";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { CachedImage } from "../../../shared/components/CachedImage";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { getInitials } from "../../../shared/utils/getInitials";
import type { TripDetailsResponse } from "../types/trip";
import {
  formatApiTime,
  formatDate,
  formatTime,
} from "./MarketplaceTripOverview";
import { formatTripDepartureDate } from "../utils/tripDate";

export function MarketplaceTripInformation({
  trip,
  afterDriver,
}: {
  trip: TripDetailsResponse;
  afterDriver?: ReactNode;
}) {
  const { theme } = useUnistyles();

  return (
    <>
      <PublicProfileLink
        uid={trip.driver.uid}
        role="driver"
        name={trip.driver.name}
        style={styles.driverCard}
      >
        {trip.driver.photoUrl ? (
          <CachedImage
            source={{ uri: trip.driver.photoUrl }}
            style={styles.driverAvatar}
            accessibilityLabel={`${trip.driver.name}'s profile photo`}
          />
        ) : (
          <View style={styles.driverAvatarFallback}>
            <Text style={styles.driverInitials}>
              {getInitials(trip.driver.name, "")}
            </Text>
          </View>
        )}
        <View style={styles.driverInfo}>
          <Text style={styles.cardEyebrow}>Driver</Text>
          <Text style={styles.driverName}>{trip.driver.name}</Text>
          <Text style={styles.driverAvailability}>
            {trip.availableSeats} of {trip.capacity} spots available
          </Text>
        </View>
        <MaterialCommunityIcons
          name="shield-check"
          size={19}
          color={theme.colors.text}
        />
      </PublicProfileLink>
      {afterDriver}

      <View style={styles.summaryCard}>
        <View style={styles.dateSummaryRow}>
          <SummaryColumn
            icon="clock-outline"
            title="Order Cut-Off"
            value={formatDate(trip.orderCutoffAt)}
            detail={formatTime(trip.orderCutoffAt)}
          />
          <View style={styles.summaryDivider} />
          <SummaryColumn
            icon="calendar-blank-outline"
            title="Departing"
            value={formatTripDepartureDate(trip.departureAt)}
            detail={formatApiTime(trip.departureAt)}
          />
          <View style={styles.summaryDivider} />
          <SummaryColumn
            icon="truck-outline"
            title="Latest Delivery"
            value={formatDate(trip.deliveryLatestBy)}
            detail={formatTime(trip.deliveryLatestBy)}
          />
        </View>
      </View>

      <InfoCard
        icon="information-outline"
        title="About This Trip"
        description={
          trip.notes?.trim() || "No additional trip information was provided."
        }
      />
      <InfoCard
        icon="tag-outline"
        title="Service Fee"
        description="This helps keep the service running and supports our community."
        value="15% of order total"
        showInfo
      />
    </>
  );
}

function SummaryColumn({
  icon,
  title,
  value,
  detail,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  value: string;
  detail?: string;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.summaryColumn}>
      <MaterialCommunityIcons
        name={icon}
        size={16}
        color={theme.colors.text}
      />
      <Text style={styles.summaryTitle} numberOfLines={2}>
        {title}
      </Text>
      <Text style={styles.summaryValue} numberOfLines={2}>
        {value}
      </Text>
      {detail ? (
        <Text style={styles.summaryDetail} numberOfLines={1}>
          {detail}
        </Text>
      ) : null}
    </View>
  );
}

function InfoCard({
  icon,
  title,
  description,
  value,
  showInfo = false,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  description: string;
  value?: string;
  showInfo?: boolean;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.infoCard}>
      <View style={styles.sectionHeading}>
        <MaterialCommunityIcons
          name={icon}
          size={16}
          color={theme.colors.text}
        />
        <Text style={styles.sectionTitle}>{title}</Text>
        {showInfo ? (
          <MaterialCommunityIcons
            name="information-outline"
            size={14}
            color={theme.colors.muted}
          />
        ) : null}
      </View>
      {value ? <Text style={styles.infoValue}>{value}</Text> : null}
      <Text style={styles.infoText}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  driverCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 64,
    padding: theme.spacing.sm,
  },
  driverAvatar: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  driverAvatarFallback: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  driverInitials: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  driverInfo: {
    flex: 1,
    gap: 2,
  },
  cardEyebrow: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  driverName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  driverAvailability: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    padding: theme.spacing.sm,
  },
  dateSummaryRow: {
    alignItems: "stretch",
    flexDirection: "row",
  },
  summaryColumn: {
    alignItems: "center",
    flex: 1,
    gap: 3,
    justifyContent: "center",
    minWidth: 0,
    paddingHorizontal: theme.spacing.xs,
  },
  summaryDivider: {
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.xs,
    width: 1,
  },
  summaryTitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  summaryValue: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
  },
  summaryDetail: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    gap: 4,
    padding: theme.spacing.sm,
  },
  sectionHeading: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  infoValue: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  infoText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    lineHeight: 16,
  },
}));
