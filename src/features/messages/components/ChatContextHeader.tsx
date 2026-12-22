import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { CachedImage } from "../../../shared/components/CachedImage";
import { StoreLogo } from "../../../shared/components/StoreLogo";
import { formatCurrencyAmount } from "../../../shared/utils/formatCurrencyAmount";
import { getInitials } from "../../../shared/utils/getInitials";
import { resolveAvatarUrl } from "../../../shared/utils/resolveAvatarUrl";
import { PublicProfileLink } from "../../profile/components/PublicProfileLink";
import { usePublicProfile } from "../../profile/hooks/usePublicProfile";
import { RequestStatusTimeline } from "../../request/components/RequestStatusTimeline";
import type { ChatDetailHeaderProps } from "./ChatDetailHeader";

export function ChatContextHeader({
  isRequest, conversation, request, statusTimestamps, profile, participantName,
  participantAvatar, contextTitle, onBack, onOptions,
}: ChatDetailHeaderProps) {
  const { theme } = useUnistyles();
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const { data } = usePublicProfile(profile);
  const photo = resolveAvatarUrl(data?.photoUrl) ?? participantAvatar;
  const name = data?.displayName || participantName;
  const role = profile?.role === "driver" ? "Driver" : profile ? "Requester" : "";
  const driver = data?.role === "driver" ? data.driver : undefined;
  const stores = conversation?.stores?.length ? conversation.stores : request?.stores;
  const store = stores?.[0];
  const route = [
    conversation?.location?.from || request?.trip?.origin || request?.origin,
    conversation?.location?.to || request?.trip?.destination || request?.destination,
  ].filter(Boolean).join("  →  ");
  const title = conversation?.messageType?.trim()
    .replace(/[_-]+/g, " ").replace(/\b\w/g, letter => letter.toUpperCase()) ||
    (request?.kind === "order" ? "Order Request" : contextTitle);
  const amount = formatCurrencyAmount(request?.total);
  const accent = isRequest ? theme.colors.requestAccent : theme.colors.primaryAccent;
  const badgeColor = isRequest ? theme.colors.request : theme.colors.primary;

  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={styles.action}>
          <MaterialCommunityIcons name="chevron-left" size={26} color={accent} />
        </Pressable>
        {store && (
          <View>
            <StoreLogo name={store.name} size={42}
              imageUrl={"image" in store ? store.image : undefined} />
            {stores && stores.length > 1 && (
              <Text style={styles.more}>+{stores.length - 1}</Text>
            )}
          </View>
        )}
        <View style={styles.info}>
          {route ? <Text numberOfLines={1} style={styles.caption}>{route}</Text> : null}
          <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>{title}</Text>
          {request && (
            <View style={[styles.badge, { backgroundColor: badgeColor }]}>
              <Text style={styles.status}>{request.status.replace(/[_-]/g, " ")}</Text>
            </View>
          )}
        </View>
        {amount && (
          <Text
            style={[styles.amount, { color: accent }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLabel={`Total ${amount}`}
          >
            {amount}
          </Text>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel="Conversation options"
          onPress={onOptions} style={styles.action}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color={accent} />
        </Pressable>
      </View>

      <PublicProfileLink uid={profile?.uid} role={profile?.role} name={name}
        style={styles.person} showChevron={false}>
        <View style={styles.avatar}>
          {photo && failedPhoto !== photo ? (
            <CachedImage source={{ uri: photo }} style={styles.photo}
              contentFit="cover" onError={() => setFailedPhoto(photo)} />
          ) : (
            <Text style={styles.name}>{getInitials(name)}</Text>
          )}
        </View>
        <View style={styles.info}>
          <Text numberOfLines={1} style={styles.name}>{name}{role ? ` (${role})` : ""}</Text>
          {driver && (
            <View style={styles.line}>
              {driver.rating != null && driver.ratingCount > 0 && (
                <>
                  <MaterialCommunityIcons name="star" size={15} color={theme.colors.secondary} />
                  <Text style={styles.stat}>{driver.rating.toFixed(1)}</Text>
                </>
              )}
              <Text style={styles.caption}>{driver.totalTrips} {driver.totalTrips === 1 ? "trip" : "trips"}</Text>
            </View>
          )}
          {data?.role === "requester" && (
            <Text style={styles.caption}>{data.requester.completedRequests} completed requests</Text>
          )}
        </View>
        {profile && <Text style={[styles.button, { color: accent }]}>View {role} Profile</Text>}
      </PublicProfileLink>
      {request && (
        <View style={styles.timeline}>
          <RequestStatusTimeline
            request={request}
            statusTimestamps={statusTimestamps}
            isRequest={isRequest}
            showHeading={false}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.surface,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
  },
  top: {
    flexDirection: "row", alignItems: "center", paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs, borderBottomWidth: 1, borderColor: theme.colors.border,
  },
  action: { width: 38, height: 44, alignItems: "center", justifyContent: "center" },
  amount: { maxWidth: "28%", fontSize: theme.typography.bodySmall, fontWeight: "700" },
  more: {
    position: "absolute", bottom: -4, right: -3, backgroundColor: theme.colors.primary,
    color: theme.colors.onPrimary, fontSize: 10, borderRadius: 8, paddingHorizontal: 4,
  },
  info: { flex: 1, minWidth: 0, gap: 3, marginHorizontal: theme.spacing.sm },
  line: { flexDirection: "row", gap: 4, alignItems: "center" },
  caption: { flexShrink: 1, fontSize: theme.typography.compact, color: theme.colors.muted },
  title: { color: theme.colors.text, fontSize: theme.typography.sectionTitle, fontWeight: "700" },
  badge: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 4, paddingVertical: 2,
    borderRadius: 4, alignSelf: "flex-start",
  },
  status: { flexShrink: 1, textTransform: "uppercase", fontSize: 10, fontWeight: "700", color: theme.colors.onPrimary },
  person: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  avatar: {
    height: 40, width: 40, borderRadius: 20, overflow: "hidden", alignItems: "center",
    justifyContent: "center", backgroundColor: theme.colors.primarySoft,
  },
  photo: { width: "100%", height: "100%" },
  name: { fontSize: theme.typography.bodySmall, color: theme.colors.text, fontWeight: "700" },
  stat: { fontSize: theme.typography.caption, color: theme.colors.text, fontWeight: "700" },
  button: {
    fontSize: theme.typography.compact, fontWeight: "700",
    paddingHorizontal: theme.spacing.sm, paddingVertical: theme.spacing.sm,
    borderWidth: 1, borderRadius: 7, borderColor: theme.colors.controlBorder, maxWidth: "45%",
  },
  timeline: { paddingHorizontal: theme.spacing.sm, paddingTop: theme.spacing.xs },
}));
