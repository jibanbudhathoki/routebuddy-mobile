import { useEffect, useRef } from "react";
import {
  Animated,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

type SkeletonVariant =
  | "detail"
  | "form"
  | "list"
  | "messages"
  | "notifications"
  | "conversations"
  | "profile";

interface SkeletonBlockProps {
  width?: ViewStyle["width"];
  height?: ViewStyle["height"];
  borderRadius?: number;
  alignSelf?: ViewStyle["alignSelf"];
  marginRight?: ViewStyle["marginRight"];
}

interface SkeletonLoaderProps {
  variant?: SkeletonVariant;
  rows?: number;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonBlock({
  width = "100%",
  height = 14,
  borderRadius = 8,
  alignSelf,
  marginRight,
}: SkeletonBlockProps) {
  const { theme } = useUnistyles();
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.95,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{
        alignSelf,
        backgroundColor: theme.colors.border,
        borderRadius,
        flexShrink: 0,
        height,
        marginRight,
        opacity,
        width,
      }}
    />
  );
}

export function SkeletonLoader({
  variant = "list",
  rows = 3,
  style,
}: SkeletonLoaderProps) {
  const rowKeys = Array.from({ length: rows }, (_, index) => index);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Loading content"
      style={[styles.container, style]}
    >
      {variant === "messages" ? (
        <>
          <SkeletonBlock width="70%" height={56} alignSelf="flex-start" />
          <SkeletonBlock width="62%" height={48} alignSelf="flex-end" />
          <SkeletonBlock width="76%" height={64} alignSelf="flex-start" />
          <SkeletonBlock width="54%" height={48} alignSelf="flex-end" />
        </>
      ) : variant === "detail" ? (
        <>
          <SkeletonBlock width="62%" height={24} />
          <SkeletonBlock height={150} borderRadius={16} />
          {rowKeys.map((index) => (
            <SkeletonBlock key={index} height={56} borderRadius={12} />
          ))}
        </>
      ) : variant === "form" ? (
        <>
          <SkeletonBlock width="58%" height={24} />
          {rowKeys.map((index) => (
            <View key={index} style={styles.field}>
              <SkeletonBlock width="42%" height={12} />
              <SkeletonBlock height={50} borderRadius={10} />
            </View>
          ))}
        </>
      ) : variant === "profile" ? (
        <>
          <View style={styles.profileHeader}>
            <SkeletonBlock width={64} height={64} borderRadius={32} />
            <View style={styles.profileTitle}>
              <SkeletonBlock width="72%" height={18} />
              <SkeletonBlock width="54%" height={13} />
            </View>
          </View>
          {rowKeys.map((index) => (
            <SkeletonBlock key={index} height={58} borderRadius={12} />
          ))}
        </>
      ) : variant === "notifications" ? (
        rowKeys.map((index) => (
          <View key={index} style={styles.notificationRow}>
            <SkeletonBlock width={44} height={44} borderRadius={22} />
            <View style={styles.notificationCopy}>
              <SkeletonBlock width="62%" height={15} />
              <SkeletonBlock width="92%" height={13} />
              <SkeletonBlock width="28%" height={11} />
            </View>
          </View>
        ))
      ) : variant === "conversations" ? (
        rowKeys.map((index) => (
          <View key={index} style={styles.conversationRow}>
            <SkeletonBlock width={54} height={54} borderRadius={27} />
            <View style={styles.conversationCopy}>
              <View style={styles.conversationHeader}>
                <SkeletonBlock width="48%" height={16} />
                <SkeletonBlock width="20%" height={11} />
              </View>
              <SkeletonBlock width="80%" height={13} />
            </View>
          </View>
        ))
      ) : (
        rowKeys.map((index) => (
          <View key={index} style={styles.listRow}>
            <SkeletonBlock width={48} height={48} borderRadius={24} />
            <View style={styles.listCopy}>
              <SkeletonBlock width="66%" height={15} />
              <SkeletonBlock width="92%" height={12} />
            </View>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    width: "100%",
  },
  field: {
    gap: theme.spacing.xs,
  },
  listRow: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.md,
    padding: theme.spacing.md,
  },
  listCopy: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  profileHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  profileTitle: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  notificationRow: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.md,
    padding: theme.spacing.md,
  },
  notificationCopy: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  conversationRow: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    flexDirection: "row",
    minHeight: 78,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  conversationCopy: {
    alignSelf: "stretch",
    borderBottomColor: theme.colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: theme.spacing.sm,
    justifyContent: "center",
    marginLeft: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
  },
  conversationHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
}));
