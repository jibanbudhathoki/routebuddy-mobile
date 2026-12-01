import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { StoreImageMap } from "../../../shared/store/hooks/useStoreImageMap";
import type { SharedTripDetails, TripDetailsResponse } from "../types/trip";

export function TripDetailsRouteSections({
  trip,
  storeImageMap,
}: {
  trip: TripDetailsResponse | SharedTripDetails;
  storeImageMap?: StoreImageMap;
}) {
  const { theme } = useUnistyles();

  return (
    <>
      <View style={styles.section}>
        <SectionTitle title={`Stores (${trip.stores.length})`} />
        <View style={styles.card}>
          {trip.stores.map((store, index) => (
            <StoreRow
              key={store.uid}
              name={store.name}
              imageUrl={storeImageMap?.byUid.get(store.uid)}
              location={`${store.location.city.name}, ${store.location.province.name}`}
              showDivider={index < trip.stores.length - 1}
            />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle title="Route Overview" />
        <View style={[styles.card, styles.routeCard]}>
          <View style={styles.routeStops}>
            <RouteStop label="Pickup" location={trip.origin} />
            <RouteStop label="Delivery" location={trip.destination} />
          </View>
          <View style={styles.mapButton}>
            <MaterialCommunityIcons
              name="navigation-variant"
              size={15}
              color={theme.colors.text}
            />
            <Text style={styles.mapButtonText}>View on Map</Text>
          </View>
        </View>
      </View>
    </>
  );
}

function SectionTitle({ title }: { title: string }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function StoreRow({
  name,
  imageUrl,
  location,
  showDivider,
}: {
  name: string;
  imageUrl?: string | null;
  location: string;
  showDivider: boolean;
}) {
  return (
    <View style={[styles.storeRow, showDivider && styles.storeRowDivider]}>
      <StoreLogo imageUrl={imageUrl} name={name} size={32} />
      <View style={styles.storeInfo}>
        <Text style={styles.storeName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.storeItems} numberOfLines={1}>
          {location}
        </Text>
      </View>
    </View>
  );
}

function RouteStop({ label, location }: { label: string; location: string }) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.routeStop}>
      <MaterialCommunityIcons
        name="map-marker"
        size={17}
        color={theme.colors.text}
      />
      <View>
        <Text style={styles.stopLabel}>{label}</Text>
        <Text style={styles.stopLocation}>{location}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  section: {
    gap: 5,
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
    overflow: "hidden",
    paddingHorizontal: theme.spacing.sm,
  },
  storeRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 52,
  },
  storeRowDivider: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  storeInfo: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  storeName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  storeItems: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  routeCard: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 78,
    paddingVertical: theme.spacing.sm,
  },
  routeStops: {
    gap: theme.spacing.sm,
  },
  routeStop: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  stopLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  stopLocation: {
    color: theme.colors.muted,
    fontSize: theme.typography.bodySmall,
    marginTop: 2,
  },
  mapButton: {
    alignItems: "center",
    borderColor: theme.colors.border,
    borderRadius: 6,
    borderWidth: 1,
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  mapButtonText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "500",
  },
}));
