import { Image, Pressable, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import type { ListMyTripsResponse } from "../types/trip";

interface TripCardProps {
  trip: ListMyTripsResponse;
}

export function TripCard({ trip }: TripCardProps) {
  const router = useRouter();
  const { theme } = useUnistyles();
  const departure = new Date(trip.departureAt);
  const date = departure.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const price = trip.price ?? "-";
  const status = trip.status.replace(/[_-]+/g, " ").toUpperCase();
  const bookedSeats = trip.capacity - trip.availableSeats;

  return (
    <View style={styles.card}>
      <View style={styles.tripHeader}>
        {trip.driver.photoUrl ? (
          <Image
            source={{ uri: trip.driver.photoUrl }}
            style={styles.driverPhoto}
            accessibilityLabel={`${trip.driver.name}'s profile photo`}
          />
        ) : (
          <View style={styles.driverPhotoFallback}>
            <Text style={styles.driverInitials}>
              {trip.driver.name
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.routeDetails}>
          <View style={styles.tripHeading}>
            <Text style={styles.tripBadge}>{status}</Text>
            <Text style={styles.driverName} numberOfLines={1}>
              {trip.driver.name}
            </Text>
          </View>
        </View>
        <View style={styles.seatsBadge}>
          <MaterialCommunityIcons
            name="account-multiple-outline"
            size={13}
            color={theme.colors.text}
          />
          <Text style={styles.seatsText} numberOfLines={1}>
            {trip.availableSeats} of {trip.capacity} seats left
          </Text>
        </View>
      </View>

      <View style={styles.route}>
        <Text style={styles.location} numberOfLines={1}>
          {trip.origin}
        </Text>
        <MaterialCommunityIcons
          name="arrow-right"
          size={15}
          color={theme.colors.text}
        />
        <Text style={styles.location} numberOfLines={1}>
          {trip.destination}
        </Text>
      </View>

      <View style={styles.tripMeta}>
        <View style={styles.scheduleItem}>
          <MaterialCommunityIcons
            name="calendar-month-outline"
            size={13}
            color={theme.colors.muted}
          />
          <Text style={styles.scheduleText}>{date}</Text>
        </View>
        <View style={styles.scheduleItem}>
          <MaterialCommunityIcons
            name="seat-outline"
            size={13}
            color={theme.colors.muted}
          />
          <Text style={styles.scheduleText}>
            {bookedSeats} booked / {trip.capacity}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.earnings}>
          <Text style={styles.earningsLabel}>Price</Text>
          <Text style={styles.earningsAmount} numberOfLines={1}>
            {price}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/trip-details",
              params: { uid: trip.uid },
            })
          }
          style={styles.detailsButton}
        >
          <Text style={styles.detailsLabel}>View Trip Details</Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={16}
            color={theme.colors.onPrimary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    elevation: 2,
    overflow: "hidden",
    padding: theme.spacing.sm,
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  driverPhoto: {
    borderRadius: 19,
    height: 38,
    resizeMode: "cover",
    width: 38,
  },
  driverPhotoFallback: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 19,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  driverInitials: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  tripHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 38,
  },
  tripHeading: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  driverName: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.bodySmall,
    fontWeight: "600",
  },
  routeDetails: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  tripBadge: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
    color: theme.colors.onPrimary,
    fontSize: theme.typography.compact,
    fontWeight: "700",
    overflow: "hidden",
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  seatsBadge: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    flexDirection: "row",
    gap: 3,
    maxWidth: "42%",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 5,
  },
  seatsText: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  route: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  location: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  tripMeta: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  scheduleItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 3,
  },
  scheduleText: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  earnings: {
    flex: 1,
    justifyContent: "center",
  },
  earningsLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  earningsAmount: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 2,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  detailsButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 32,
    paddingHorizontal: theme.spacing.sm,
  },
  detailsLabel: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
}));
