import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonImage } from "../../../shared/components/SkeletonImage";
import { getInitials } from "../../../shared/utils/getInitials";
import { resolveAvatarUrl } from "../../../shared/utils/resolveAvatarUrl";
import type { PublicProfile } from "../validations/publicProfile";
import { ProfileSection } from "./ProfileSection";

function ProfileRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === "") return null;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text selectable style={styles.value}>{value}</Text>
    </View>
  );
}

function ProfileHeader({ profile }: { profile: PublicProfile }) {
  const { theme } = useUnistyles();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const uri = resolveAvatarUrl(profile.photoUrl);
  const { location, memberSince, displayName } = profile;
  const place = [location?.city, location?.provinceCode || location?.province]
    .filter(Boolean).join(", ");
  const joined = memberSince ? new Date(memberSince) : null;
  const driver = profile.role === "driver" ? profile.driver : null;

  return (
    <View style={styles.header}>
      {uri && uri !== failedUri ? (
        <SkeletonImage
          source={{ uri }}
          containerStyle={styles.avatar}
          imageStyle={styles.photo}
          contentFit="cover"
          accessibilityLabel={`${displayName}’s profile photo`}
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.initials}>{getInitials(displayName)}</Text>
        </View>
      )}
      <Text accessibilityRole="header" style={styles.name}>
        {displayName}{profile.isMe ? " (you)" : ""}
      </Text>
      {place ? <Text style={styles.label}>{place}</Text> : null}
      {joined && Number.isFinite(joined.getTime()) ? (
        <Text style={styles.label}>
          Member since {joined.toLocaleDateString(undefined, {
            month: "long", year: "numeric", timeZone: "UTC",
          })}
        </Text>
      ) : null}
      {driver && (
        <View style={styles.rating}>
          <MaterialCommunityIcons name="star" size={18} color={theme.colors.secondary} />
          <Text style={styles.value}>
            {driver.ratingCount === 0 ? "No ratings yet" : [
              driver.rating?.toFixed(1),
              `${driver.ratingCount} rating${driver.ratingCount === 1 ? "" : "s"}`,
            ].filter(Boolean).join(" · ")}
          </Text>
        </View>
      )}
    </View>
  );
}

export function PublicProfileContent({ profile }: { profile: PublicProfile }) {
  const { contact } = profile;
  return (
    <View>
      <ProfileHeader profile={profile} />
      {profile.role === "driver" ? (
        <ProfileSection title="Driver activity">
          <ProfileRow label="Total trips" value={profile.driver.totalTrips} />
          <ProfileRow label="Completed trips" value={profile.driver.completedTrips} />
          <ProfileRow label="Completed deliveries" value={profile.driver.completedDeliveries} />
        </ProfileSection>
      ) : (
        <ProfileSection title="Requester activity">
          <ProfileRow label="Total requests" value={profile.requester.totalRequests} />
          <ProfileRow label="Completed requests" value={profile.requester.completedRequests} />
        </ProfileSection>
      )}
      {profile.homeTown || profile.communityName ? (
        <ProfileSection title="About">
          <ProfileRow label="Hometown" value={profile.homeTown} />
          <ProfileRow label="Community" value={profile.communityName} />
        </ProfileSection>
      ) : null}
      {contact?.phone || contact?.email ? (
        <ProfileSection title="Contact">
          <ProfileRow label="Phone" value={contact.phone} />
          <ProfileRow label="Email" value={contact.email} />
        </ProfileSection>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: { alignItems: "center", gap: theme.spacing.sm, paddingTop: theme.spacing.md },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primarySoft,
  },
  photo: { width: "100%", height: "100%" },
  initials: { fontSize: theme.typography.screenTitle, fontWeight: "700", color: theme.colors.text },
  name: {
    fontSize: theme.typography.screenTitle,
    fontWeight: "700",
    textAlign: "center",
    color: theme.colors.text,
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  label: { color: theme.colors.muted, fontSize: theme.typography.body },
  value: {
    color: theme.colors.text,
    fontWeight: "600",
    fontSize: theme.typography.body,
    flexShrink: 1,
  },
}));
