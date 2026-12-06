import { Image, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { RequestDetailsResponse } from "../types/request";
import { formatRequestDate, formatRequestTime } from "../utils/requestFormatters";

export function MarketplaceRequestInformation({
  request,
}: {
  request: RequestDetailsResponse;
}) {
  const { theme } = useUnistyles();
  const requesterName =
    request.requester.name?.trim() ||
    request.requester.fName?.trim() ||
    "Requester";

  return (
    <>
      <View style={styles.requesterCard}>
        {request.requester.photoUrl ? (
          <Image
            source={{ uri: request.requester.photoUrl }}
            style={styles.avatar}
            accessibilityLabel={`${requesterName}'s profile photo`}
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarInitials}>{getInitials(requesterName)}</Text>
          </View>
        )}
        <View style={styles.requesterInfo}>
          <Text style={styles.eyebrow}>Requester</Text>
          <Text style={styles.requesterName}>{requesterName}</Text>
        </View>
      </View>

      <View style={styles.dateCard}>
        <DateColumn
          label="Needed By"
          date={request.neededBy}
          icon="calendar-blank-outline"
        />
        <View style={styles.divider} />
        <DateColumn
          label="Latest Delivery"
          date={request.latestDeliveryBy}
          icon="truck-outline"
        />
      </View>
    </>
  );
}

function DateColumn({
  label,
  date,
  icon,
}: {
  label: string;
  date: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.dateColumn}>
      <MaterialCommunityIcons name={icon} size={17} color={theme.colors.text} />
      <Text style={styles.dateLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.dateValue}>{formatRequestDate(date)}</Text>
      <Text style={styles.dateTime}>{formatRequestTime(date)}</Text>
    </View>
  );
}

function getInitials(name: string) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return initials || "?";
}

const styles = StyleSheet.create((theme) => ({
  requesterCard: {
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
  avatar: {
    borderRadius: 22,
    height: 44,
    width: 44,
  },
  avatarFallback: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  avatarInitials: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  requesterInfo: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
  },
  requesterName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  dateCard: {
    alignItems: "stretch",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: 100,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  dateColumn: {
    alignItems: "center",
    flex: 1,
    gap: 3,
    justifyContent: "center",
    minWidth: 0,
    paddingHorizontal: theme.spacing.xs,
  },
  dateLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  dateValue: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
  },
  dateTime: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  divider: {
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.xs,
    width: 1,
  },
}));
