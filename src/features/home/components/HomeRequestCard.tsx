import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { StoreLogo } from "../../../shared/components/StoreLogo";
import type { MyRequestListItem } from "../../request/types/request";
import { formatRequestDate } from "../../request/utils/requestFormatters";

interface HomeRequestCardProps {
  request: MyRequestListItem;
  storeImageUrl?: string | null;
}

export function HomeRequestCard({ request, storeImageUrl }: HomeRequestCardProps) {
  const router = useRouter();
  const { theme } = useUnistyles();
  const requesterName = request.requester?.name || "Requester";
  const initials = requesterName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const neededDate = formatRequestDate(request.neededBy);
  const latestDate = formatRequestDate(request.latestDeliveryBy);

  return (
    <View style={styles.card}>
      <View style={styles.requesterRow}>
        {request.requester?.photoUrl ? (
          <Image
            source={{ uri: request.requester.photoUrl }}
            style={styles.avatar}
            accessibilityLabel={`${requesterName}'s profile photo`}
          />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarInitials}>{initials}</Text>
          </View>
        )}
        <View style={styles.requesterInfo}>
          <Text style={styles.requesterName} numberOfLines={1}>
            {requesterName}
          </Text>
          <View style={styles.statusRow}>
            <MaterialCommunityIcons
              name="checkbox-blank-circle"
              size={9}
              color={theme.colors.text}
            />
            <Text style={styles.statusText}>
              {request.status.replace(/[_-]+/g, " ")}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.routeRow}>
        <Text style={styles.route} numberOfLines={1}>
          {request.origin}
        </Text>
        <MaterialCommunityIcons
          name="arrow-right"
          size={16}
          color={theme.colors.text}
        />
        <Text style={styles.route} numberOfLines={1}>
          {request.destination}
        </Text>
      </View>

      <View style={styles.detailsRow}>
        {request.stores?.length ? (
          <View style={styles.storeItem}>
            <StoreLogo
              imageUrl={storeImageUrl}
              name={request.stores[0]}
              size={18}
              fallbackBackgroundColor={theme.colors.request}
            />
            <Text style={styles.storeName} numberOfLines={1}>
              {request.stores[0]}
            </Text>
            {request.stores.length > 1 ? (
              <Text style={styles.moreStoresText}>
                +{request.stores.length - 1} more
              </Text>
            ) : null}
          </View>
        ) : null}
        {request.stores?.length ? <View style={styles.rowSeparator} /> : null}
        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="calendar-blank-outline"
            size={13}
            color={theme.colors.text}
          />
          <Text style={styles.detailText} numberOfLines={1}>
            Needed {neededDate}
          </Text>
        </View>
        <View style={styles.rowSeparator} />
        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="truck-outline"
            size={13}
            color={theme.colors.text}
          />
          <Text style={styles.detailText} numberOfLines={1}>
            By {latestDate}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.totalCost} numberOfLines={1}>
          {request.totalCost ?? "-"}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/(tabs)/marketplace-request-details",
              params: { uid: request.uid },
            })
          }
          style={styles.detailsButton}
        >
          <Text style={styles.detailsText}>Request Details</Text>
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
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.sm,
    shadowColor: theme.colors.text,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  requesterRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: 19,
    height: 40,
    justifyContent: "center",
    width: 38,
  },
  avatarInitials: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  requesterInfo: {
    flex: 1,
    gap: 2,
  },
  requesterName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  statusRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  statusText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    textTransform: "capitalize",
  },
  routeRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  route: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  detailsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
  },
  detailItem: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: 4,
  },
  rowSeparator: {
    backgroundColor: theme.colors.border,
    height: 16,
    width: 1,
  },
  detailText: {
    color: theme.colors.muted,
    flexShrink: 1,
    fontSize: theme.typography.compact,
  },
  storeItem: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: 4,
    maxWidth: "34%",
  },
  storeName: {
    color: theme.colors.text,
    flexShrink: 1,
    fontSize: theme.typography.compact,
    fontWeight: "600",
  },
  moreStoresText: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
    marginLeft: 2,
  },
  cardFooter: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: theme.spacing.sm,
  },
  totalCost: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    fontWeight: "800",
    marginRight: theme.spacing.sm,
  },
  detailsButton: {
    alignItems: "center",
    backgroundColor: theme.colors.request,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.xs,
    justifyContent: "center",
    minHeight: 32,
    paddingHorizontal: theme.spacing.sm,
  },
  detailsText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
}));
