import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useUnistyles } from "react-native-unistyles";

import { useCityProvinceRoute } from "../city/hooks/useCityProvinceRoute";
import { SkeletonImage } from "./SkeletonImage";
import { StoreLogoStrip } from "./StoreLogoStrip";
import { styles } from "./requestCard.styles";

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