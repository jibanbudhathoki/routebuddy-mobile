import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { StyleSheet,useUnistyles } from "react-native-unistyles";

import { useCityProvinceRoute } from "../city/hooks/useCityProvinceRoute";

import { SkeletonImage } from "./SkeletonImage";
import { ProfileAvatarButton } from "./ProfileAvatarButton";
import { StoreLogoStrip } from "./StoreLogoStrip";

interface HomeTripCardProps {
  driver: {
    name: string;
    photoUrl?: string | null;
  };
  status: string;
  origin: string;
  destination: string;
  departureLabel: string;
  secondarySchedule: {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    label: string;
  };
  stores?: readonly string[];
  price: string;
  availableSeats?: number;
  capacity?: number;
  storeImagesByName?: ReadonlyMap<string, string>;
  showStores?: boolean;
  showServiceFee?: boolean;
  onViewDetails?: () => void;
  onProfilePress?: () => Promise<void>;
  onShare?: () => void;
}

export function HomeTripCard({
  driver,
  status,
  origin,
  destination,
  departureLabel,
  secondarySchedule,
  stores = [],
  price,
  availableSeats,
  capacity,
  storeImagesByName,
  showStores = true,
  showServiceFee = true,
  onViewDetails,
  onProfilePress,
  onShare,
}: HomeTripCardProps) {
  const { theme } = useUnistyles();
  const route = useCityProvinceRoute(origin, destination);
  const initials = driver.name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={styles.card}>
      <View style={styles.driverRow}>
        <ProfileAvatarButton name={driver.name} onPress={onProfilePress}>
          {driver.photoUrl ? (
            <SkeletonImage
              accessibilityLabel={`${driver.name}'s profile photo`}
              cachePolicy="memory-disk"
              contentFit="cover"
              priority="high"
              source={{ uri: driver.photoUrl }}
              containerStyle={styles.avatar}
              imageStyle={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarInitials}>{initials}</Text>
            </View>
          )}
        </ProfileAvatarButton>
        <View style={styles.driverInfo}>
          <Text style={styles.driverName} numberOfLines={1}>
            {driver.name}
          </Text>
          <View style={styles.statusRow}>
            <MaterialCommunityIcons
              name="check-circle"
              size={13}
              color={theme.colors.text}
            />
            <Text style={styles.statusText}>{status.replace(/[_-]+/g, " ")}</Text>
          </View>
        </View>
        {availableSeats !== undefined && capacity !== undefined ? (
          <View style={styles.spotsBadge}>
            <MaterialCommunityIcons
              name="account-multiple"
              size={12}
              color={theme.colors.text}
            />
            <Text style={styles.spotsText} numberOfLines={1}>
              {availableSeats} of {capacity} spots remaining
            </Text>
          </View>
        ) : null}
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

      <View style={styles.scheduleRow}>
        <View style={styles.scheduleItem}>
          <MaterialCommunityIcons
            name="calendar-blank-outline"
            size={12}
            color={theme.colors.muted}
          />
          <Text style={styles.scheduleText} numberOfLines={1}>
            {departureLabel}
          </Text>
        </View>
        <View style={styles.rowSeparator} />
        <View style={styles.scheduleItem}>
          <MaterialCommunityIcons
            name={secondarySchedule.icon}
            size={12}
            color={theme.colors.muted}
          />
          <Text style={styles.scheduleText} numberOfLines={1}>
            {secondarySchedule.label}
          </Text>
        </View>
      </View>

      {showStores ? (
        <StoreLogoStrip
          storeNames={stores}
          storeImagesByName={storeImagesByName}
        />
      ) : null}

      <View style={styles.cardFooter}>
        <View style={styles.priceInfo}>
          <Text
            style={styles.price}
            maxFontSizeMultiplier={1.1}
            numberOfLines={1}
          >
            {price}
          </Text>
          {showServiceFee ? (
            <View style={styles.feeRow}>
              <Text style={styles.feeAmount} maxFontSizeMultiplier={1.1}>
                15%
              </Text>
              <Text style={styles.feeLabel} maxFontSizeMultiplier={1.1}>
                Service Fee
              </Text>
            </View>
          ) : null}
        </View>
        <View style={styles.footerActions}>
          {onViewDetails ? (
            <Pressable
              accessibilityRole="button"
              onPress={onViewDetails}
              style={styles.detailsButton}
            >
              <Text
                style={styles.detailsText}
                maxFontSizeMultiplier={1.1}
                numberOfLines={1}
              >
                View Trip Details
              </Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={16}
                color={theme.colors.onPrimary}
              />
            </Pressable>
          ) : null}
          {onShare ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Share ${driver.name}'s trip`}
              onPress={onShare}
              style={styles.shareButton}
            >
              <MaterialCommunityIcons
                name="share-variant"
                size={17}
                color={theme.colors.primaryAccent}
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
  driverRow: {
    alignItems: "center",
    flexDirection: "row",
  },
  avatar: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 22,
    height: 44,
    justifyContent: "center",
    marginRight: theme.spacing.sm,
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
  driverInfo: {
    flex: 1,
    minWidth: 0,
  },
  driverName: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  statusRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 3,
    marginTop: 2,
  },
  statusText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textTransform: "capitalize",
  },
  spotsBadge: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    flexDirection: "row",
    gap: 3,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 5,
  },
  spotsText: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "600",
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
  scheduleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
  },
  scheduleItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    flexShrink: 1,
  },
  scheduleText: {
    color: theme.colors.muted,
    flexShrink: 1,
    fontSize: theme.typography.bodySmall,
  },
  rowSeparator: {
    backgroundColor: theme.colors.border,
    height: 16,
    marginHorizontal: theme.spacing.sm,
    width: 1,
  },
  cardFooter: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: theme.spacing.xs,
    justifyContent: "space-between",
    marginTop: theme.spacing.sm,
  },
  priceInfo: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: theme.spacing.md,
  },
  feeRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 3,
  },
  feeAmount: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "800",
  },
  feeLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  price: {
    color: theme.colors.text,
    flexShrink: 0,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  footerActions: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 0,
    gap: theme.spacing.xs,
  },
  detailsButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: 2,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: theme.spacing.sm,
  },
  detailsText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: "600",
  },
  shareButton: {
    alignItems: "center",
    borderColor: theme.colors.primaryAccent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
}));
