import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { Button } from "../../../shared/components/Button";

interface MarketplaceTripDetailsActionsProps {
  onBuildShoppingList?: () => void;
  onMessageDriver?: () => void;
  onManageTrip?: () => void;
  isOwner: boolean;
  isMessagingDriver?: boolean;
  ownerAction?: {
    title: string;
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
  };
  ownerSecondaryAction?: {
    title: string;
    onPress: () => void;
    disabled?: boolean;
  };
}

export function MarketplaceTripDetailsActions({
  onBuildShoppingList,
  onMessageDriver,
  onManageTrip,
  isOwner,
  isMessagingDriver = false,
  ownerAction,
  ownerSecondaryAction,
}: MarketplaceTripDetailsActionsProps) {
  const { theme } = useUnistyles();

  const primaryAction =
    ownerAction ??
    (onManageTrip
      ? {
          title: "Manage Trip",
          icon: "pencil-outline" as const,
          onPress: onManageTrip,
        }
      : undefined);

  return (
    <View style={styles.footer}>
      {isOwner ? (
        primaryAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{
              disabled: Boolean(primaryAction.disabled || primaryAction.loading),
              busy: Boolean(primaryAction.loading),
            }}
            disabled={primaryAction.disabled || primaryAction.loading}
            onPress={primaryAction.onPress}
            style={[
              styles.primaryButton,
              (primaryAction.disabled || primaryAction.loading) &&
                styles.disabledButton,
            ]}
          >
            {primaryAction.loading ? (
              <ActivityIndicator size="small" color={theme.colors.onPrimary} />
            ) : (
              <MaterialCommunityIcons
                name={primaryAction.icon}
                size={18}
                color={theme.colors.onPrimary}
              />
            )}
            <Text style={styles.primaryButtonText}>{primaryAction.title}</Text>
          </Pressable>
        ) : null
      ) : null}
      {isOwner && ownerSecondaryAction ? (
        <Button
          title={ownerSecondaryAction.title}
          variant="outlined"
          disabled={ownerSecondaryAction.disabled}
          onPress={ownerSecondaryAction.onPress}
        />
      ) : null}
      {!isOwner ? (
        <>
          {onBuildShoppingList ? (
            <Pressable
              accessibilityRole="button"
              onPress={onBuildShoppingList}
              style={styles.primaryButton}
            >
              <MaterialCommunityIcons
                name="cart-outline"
                size={18}
                color={theme.colors.onPrimary}
              />
              <Text style={styles.primaryButtonText}>Build Shopping List</Text>
            </Pressable>
          ) : null}
          {onMessageDriver ? (
            <Pressable
              accessibilityRole="button"
              onPress={onMessageDriver}
              disabled={isMessagingDriver}
              style={[
                styles.secondaryButton,
                isMessagingDriver && styles.disabledButton,
              ]}
            >
              {isMessagingDriver ? (
                <ActivityIndicator size="small" color={theme.colors.text} />
              ) : (
                <MaterialCommunityIcons
                  name="message-outline"
                  size={17}
                  color={theme.colors.text}
                />
              )}
              <Text style={styles.secondaryButtonText}>
                {isMessagingDriver ? "Opening Conversation..." : "Message Driver"}
              </Text>
            </Pressable>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  footer: {
    backgroundColor: theme.colors.background,
    gap: theme.spacing.xs,
    paddingBottom: theme.spacing.xs,
    paddingTop: theme.spacing.xs,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.sm,
    height: theme.sizes.actionButtonHeight,
    justifyContent: "center",
  },
  primaryButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.primaryAccent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    height: theme.sizes.actionButtonHeight,
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.65,
  },
  secondaryButtonText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
}));
