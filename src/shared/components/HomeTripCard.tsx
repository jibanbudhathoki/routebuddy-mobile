import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useCityProvinceRoute } from "../city/hooks/useCityProvinceRoute";

import { SkeletonImage } from "./SkeletonImage";
import { StoreLogoStrip } from "./StoreLogoStrip";
import { styles } from "./homeTripCard.styles";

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
