import { CachedImage } from "../../../shared/components/CachedImage";
import { PublicProfileLink } from "../../profile/components/PublicProfileLink";
import { Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export function RequestAssignedDriver({
  driver,
}: {
  driver: { uid?: string; name: string | null; photoUrl?: string | null };
}) {
  const name = driver.name || "Driver";
  const initials = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <PublicProfileLink
      uid={driver.uid}
      role="driver"
      name={name}
      style={styles.card}
    >
      {driver.photoUrl ? (
        <CachedImage
          accessibilityLabel={`${name}'s profile photo`}
          contentFit="cover"
          source={{ uri: driver.photoUrl }}
          style={styles.avatar}
        />
      ) : (
        <View style={[styles.avatar, styles.avatarFallback]}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      )}
      <View style={styles.driverInfo}>
        <Text style={styles.eyebrow}>YOUR DRIVER</Text>
        <Text numberOfLines={1} style={styles.name}>
          {name}
        </Text>
      </View>
    </PublicProfileLink>
  );
}

const styles = StyleSheet.create((theme) => ({
  card: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: theme.colors.requestSoft,
    borderRadius: 24,
    height: 48,
    justifyContent: "center",
    width: 48,
  },
  avatarFallback: {
    borderRadius: 24,
  },
  initials: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  driverInfo: {
    flex: 1,
    gap: 3,
  },
  eyebrow: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  name: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
}));
