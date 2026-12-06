import { Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export interface RouteDetailsEndpoint {
  location: string;
  address?: string;
}

export function RouteDetailsCard({
  from,
  to,
  markerColor,
}: {
  from: RouteDetailsEndpoint;
  to: RouteDetailsEndpoint;
  markerColor: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.routeRow}>
        <View style={styles.dottedLine} />
        <RoutePoint
          label="From"
          endpoint={from}
          markerColor={markerColor}
          first
        />
        <RoutePoint
          label="To"
          endpoint={to}
          markerColor={markerColor}
          last
        />
      </View>
    </View>
  );
}

function RoutePoint({
  label,
  endpoint,
  markerColor,
  first = false,
  last = false,
}: {
  label: string;
  endpoint: RouteDetailsEndpoint;
  markerColor: string;
  first?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.point, last && styles.destinationPoint]}>
      <View
        style={[
          styles.marker,
          last && styles.hollowMarker,
          { borderColor: markerColor },
          first && { backgroundColor: markerColor },
        ]}
      />
      <Text style={[styles.label, last && styles.destinationText]}>
        {label}
      </Text>
      <Text
        numberOfLines={2}
        style={[styles.location, last && styles.destinationText]}
      >
        {endpoint.location}
      </Text>
      {endpoint.address ? (
        <Text
          numberOfLines={2}
          style={[styles.address, last && styles.destinationText]}
        >
          {endpoint.address}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    minHeight: 78,
    padding: theme.spacing.sm,
  },
  routeRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: theme.spacing.sm,
    position: "relative",
  },
  dottedLine: {
    borderColor: theme.colors.muted,
    borderTopWidth: 1,
    borderStyle: "dashed",
    left: 5,
    position: "absolute",
    right: 7,
    top: 7,
  },
  point: {
    alignItems: "flex-start",
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  destinationPoint: {
    alignItems: "flex-end",
  },
  marker: {
    backgroundColor: theme.colors.surface,
    borderRadius: 5,
    borderWidth: 1.5,
    height: 10,
    width: 10,
    zIndex: 1,
  },
  hollowMarker: {
    borderWidth: 2,
  },
  label: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
  },
  destinationText: {
    textAlign: "right",
  },
  location: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "700",
  },
  address: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "right",
  },
}));
