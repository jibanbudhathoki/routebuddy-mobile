import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { SharedTripDetails, TripDetailsResponse } from "../types/trip";

export function TripDetailsProgress({
  trip,
}: {
  trip: TripDetailsResponse | SharedTripDetails;
}) {
  const createdAt = "createdAt" in trip ? trip.createdAt : undefined;
  const normalizedStatus = trip.status.trim().toLowerCase();
  const progress =
    normalizedStatus === "completed" || normalizedStatus === "delivered"
      ? 3
      : normalizedStatus === "delivering"
        ? 2
        : normalizedStatus === "shopping"
          ? 1
          : 0;

  return (
    <View style={styles.card}>
      <View style={styles.timeline}>
        <TimelineStep
          label="Accepted"
          time={createdAt ? formatTime(createdAt) : "--"}
          complete
        />
        <TimelineStep label="Shopping" time="--" complete={progress >= 1} />
        <TimelineStep label="Delivering" time="--" complete={progress >= 2} />
        <TimelineStep
          label="Completed"
          time="--"
          complete={progress >= 3}
          last
        />
      </View>
    </View>
  );
}

function TimelineStep({
  label,
  time,
  complete = false,
  last = false,
}: {
  label: string;
  time: string;
  complete?: boolean;
  last?: boolean;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.timelineStep}>
      <View style={styles.timelineMarkerRow}>
        {complete ? (
          <View style={styles.completeMarker}>
            <MaterialCommunityIcons
              name="check"
              size={10}
              color={theme.colors.onPrimary}
            />
          </View>
        ) : (
          <View style={styles.pendingMarker} />
        )}
        {!last ? (
          <View
            style={[
              styles.timelineLine,
              complete && styles.timelineLineComplete,
            ]}
          />
        ) : null}
      </View>
      <Text style={styles.timelineLabel}>{label}</Text>
      <Text style={styles.timelineTime}>{time}</Text>
    </View>
  );
}

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

const styles = StyleSheet.create((theme) => ({
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    overflow: "hidden",
    paddingHorizontal: theme.spacing.sm,
  },
  timeline: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: theme.spacing.sm,
  },
  timelineStep: {
    alignItems: "center",
    flex: 1,
  },
  timelineMarkerRow: {
    alignItems: "center",
    alignSelf: "stretch",
    flexDirection: "row",
    height: 18,
  },
  completeMarker: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
    height: 16,
    justifyContent: "center",
    width: 16,
    zIndex: 1,
  },
  pendingMarker: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.muted,
    borderRadius: 7,
    borderWidth: 1,
    height: 14,
    width: 14,
    zIndex: 1,
  },
  timelineLine: {
    backgroundColor: theme.colors.border,
    flex: 1,
    height: 1,
    marginLeft: -1,
  },
  timelineLineComplete: {
    backgroundColor: theme.colors.primary,
  },
  timelineLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "600",
    marginTop: theme.spacing.xs,
  },
  timelineTime: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    marginBottom: theme.spacing.sm,
    marginTop: 2,
  },
}));
