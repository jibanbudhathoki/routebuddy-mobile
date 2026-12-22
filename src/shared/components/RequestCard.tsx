import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { useCityProvinceRoute } from "../city/hooks/useCityProvinceRoute";
import { SkeletonImage } from "./SkeletonImage";
import { ProfileAvatarButton } from "./ProfileAvatarButton";
import { StoreLogoStrip } from "./StoreLogoStrip";

export interface RequestCardAction {
  label: string;
  accessibilityLabel: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
}

export interface RequestCardProps {
  requesterName: string;
  requesterPhotoUrl?: string | null;
  status: string;
  origin: string;
  destination: string;
  neededDate: string;
  latestDate: string;
  stores: readonly string[];
  totalCost: string;
  storeImagesByName?: ReadonlyMap<string, string>;
  detailsLabel?: string;
  detailsAccessibilityLabel?: string;
  onDetailsPress: () => void;
  onProfilePress?: () => Promise<void>;
  onShare?: () => void;
  secondaryAction?: RequestCardAction;
}

export function RequestCard({
  requesterName,
  requesterPhotoUrl,
  status,
  origin,
  destination,
  neededDate,
  latestDate,
  stores,
  totalCost,
  storeImagesByName,
  detailsLabel = "Request Details",
  detailsAccessibilityLabel = "View request details",
  onDetailsPress,
  onProfilePress,
  onShare,
  secondaryAction,
}: RequestCardProps) {
  const { theme } = useUnistyles();
  const route = useCityProvinceRoute(origin, destination);
  const initials = requesterName
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.card}>
      <View style={styles.requesterRow}>
        <ProfileAvatarButton name={requesterName} onPress={onProfilePress}>
          {requesterPhotoUrl ? (
            <SkeletonImage
              accessibilityLabel={`${requesterName}'s profile photo`}
              cachePolicy="memory-disk"
              contentFit="cover"
              priority="high"
              source={{ uri: requesterPhotoUrl }}
              containerStyle={styles.avatar}
              imageStyle={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>
          )}
        </ProfileAvatarButton>
        <View style={styles.requesterInfo}>
          <Text style={styles.requesterName} numberOfLines={1}>
            {requesterName}
          </Text>
          <View style={styles.statusRow}>
            <MaterialCommunityIcons
              name="checkbox-blank-circle"
              size={13}
              color={theme.colors.text}
            />
            <Text style={styles.statusText}>
              {status.replace(/[_-]+/g, " ")}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.routeRow}>
        <Text style={styles.route} numberOfLines={1}>
          {route.origin}
        </Text>
        <MaterialCommunityIcons
          name="arrow-right"
          size={16}
          color={theme.colors.text}
        />
        <Text style={styles.route} numberOfLines={1}>
          {route.destination}
        </Text>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <MaterialCommunityIcons
            name="calendar-blank-outline"
            size={12}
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
            size={12}
            color={theme.colors.text}
          />
          <Text style={styles.detailText} numberOfLines={1}>
            By {latestDate}
          </Text>
        </View>
      </View>

      <StoreLogoStrip
        storeNames={stores}
        storeImagesByName={storeImagesByName}
        fallbackBackgroundColor={theme.colors.request}
      />

      <View style={styles.cardFooter}>
        <Text style={styles.totalCost} numberOfLines={1}>
          {totalCost}
        </Text>
        <View style={styles.actions}>
          {secondaryAction ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={secondaryAction.accessibilityLabel}
              onPress={secondaryAction.onPress}
              style={[styles.detailsButton, styles.multiActionButton]}
            >
              {secondaryAction.icon ? (
                <MaterialCommunityIcons
                  name={secondaryAction.icon}
                  size={14}
                  color={theme.colors.onPrimary}
                />
              ) : null}
              <Text style={styles.detailsText} numberOfLines={1}>
                {secondaryAction.label}
              </Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={detailsAccessibilityLabel}
            onPress={onDetailsPress}
            style={[
              styles.detailsButton,
              secondaryAction && styles.multiActionButton,
            ]}
          >
            <Text style={styles.detailsText} numberOfLines={1}>
              {detailsLabel}
            </Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={16}
              color={theme.colors.onPrimary}
            />
          </Pressable>
          {onShare ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Share ${requesterName}'s request`}
              onPress={onShare}
              style={styles.shareButton}
            >
              <MaterialCommunityIcons
                name="share-variant"
                size={17}
                color={theme.colors.text}
              />
            </Pressable>
          ) : null}
        </View>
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
    padding: theme.spacing.sm + theme.spacing.xs,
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
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  avatarImage: {
    borderRadius: 22,
  },
  avatarInitials: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
  requesterInfo: {
    flex: 1,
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
    marginTop: 2,
  },
  statusText: {
    color: theme.colors.muted,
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
    fontWeight: "600",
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
    marginHorizontal: theme.spacing.sm,
    width: 1,
  },
  detailText: {
    color: theme.colors.muted,
    flexShrink: 1,
    fontSize: theme.typography.bodySmall,
  },
  cardFooter: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    justifyContent: "space-between",
    marginTop: theme.spacing.sm,
  },
  totalCost: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  actions: {
    flexShrink: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    justifyContent: "flex-end",
    maxWidth: "100%",
  },
  detailsButton: {
    alignItems: "center",
    backgroundColor: theme.colors.request,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: 2,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: theme.spacing.sm,
  },
  multiActionButton: {
    minWidth: 0,
    paddingHorizontal: theme.spacing.xs,
  },
  shareButton: {
    alignItems: "center",
    borderColor: theme.colors.requestAccent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  detailsText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "700",
  },
}));
