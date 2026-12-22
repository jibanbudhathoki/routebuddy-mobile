import { MaterialCommunityIcons } from "@expo/vector-icons";
import { PublicProfileLink } from "../../profile/components/PublicProfileLink";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";
import { SkeletonImage } from "../../../shared/components/SkeletonImage";

import type { ProfileTarget } from "../../profile/validations/publicProfile";
import type { RequestDetailsResponse } from "../../request/types/request";
import type { RequestStatusTimestamps } from "../../request/components/RequestStatusTimeline";
import type { InboxMessage } from "../types/message.types";
import { ChatContextHeader } from "./ChatContextHeader";

export interface ChatDetailHeaderProps {
  conversation?: InboxMessage;
  request?: RequestDetailsResponse;
  statusTimestamps?: RequestStatusTimestamps;
  isRequest: boolean;
  compact: boolean;
  profile?: ProfileTarget;
  participantName: string;
  participantAvatar: string | null;
  contextTitle: string;
  selectedCount: number;
  isDeleting: boolean;
  onBack: () => void;
  onCancelSelection: () => void;
  onDeleteSelected: () => void;
  onOptions: () => void;
}

export function ChatDetailHeader(props: ChatDetailHeaderProps) {
  const { conversation, request, compact, selectedCount } = props;
  const hasContext = request || conversation?.tripId || conversation?.requestId ||
    conversation?.location || conversation?.stores?.length;
  return hasContext && !compact && !selectedCount
    ? <ChatContextHeader {...props} />
    : <CompactHeader {...props} />;
}

function CompactHeader({
  profile,
  participantName,
  participantAvatar,
  contextTitle,
  selectedCount,
  isDeleting,
  onBack,
  onCancelSelection,
  onDeleteSelected,
  onOptions,
}: ChatDetailHeaderProps) {
  const { theme } = useUnistyles();
  const [hasAvatarError, setHasAvatarError] = useState(false);

  useEffect(() => {
    setHasAvatarError(false);
  }, [participantAvatar]);

  return (
    <View style={styles.header}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onBack}
        style={styles.headerAction}
      >
        <MaterialCommunityIcons
          name="arrow-left"
          size={23}
          color={theme.colors.text}
        />
      </TouchableOpacity>
      <PublicProfileLink
        uid={selectedCount ? undefined : profile?.uid}
        role={profile?.role}
        name={participantName}
        style={styles.participant}
      >
        <View style={styles.avatar}>
          {participantAvatar && !hasAvatarError ? (
            <SkeletonImage
              source={{ uri: participantAvatar }}
              containerStyle={styles.avatarImage}
              imageStyle={styles.avatarImage}
              contentFit="cover"
              cachePolicy="memory-disk"
              priority="high"
              accessibilityLabel={`${participantName} profile photo`}
              onError={() => setHasAvatarError(true)}
            />
          ) : (
            <MaterialCommunityIcons
              name="account"
              size={21}
              color={theme.colors.onPrimary}
            />
          )}
        </View>
        <View style={styles.title}>
          <Text numberOfLines={1} style={styles.participantName}>
            {participantName}
          </Text>
          <Text style={styles.contextSubtitle}>{contextTitle}</Text>
        </View>
      </PublicProfileLink>
      {selectedCount > 0 ? (
        <View style={styles.selectionToolbar}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Cancel message selection"
            onPress={onCancelSelection}
            style={styles.headerAction}
          >
            <MaterialCommunityIcons
              name="close"
              size={22}
              color={theme.colors.text}
            />
          </TouchableOpacity>
          <Text style={styles.selectionCount}>{selectedCount} selected</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Delete selected messages"
            onPress={onDeleteSelected}
            style={styles.headerAction}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator color={theme.colors.error} />
            ) : (
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={22}
                color={theme.colors.error}
              />
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Conversation options"
          style={styles.headerAction}
          onPress={onOptions}
        >
          <MaterialCommunityIcons
            name="dots-vertical"
            size={23}
            color={theme.colors.text}
          />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  header: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
    flexDirection: "row",
    height: 58,
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.md,
  },
  headerAction: {
    alignItems: "center",
    height: 42,
    justifyContent: "center",
    width: 38,
  },
  participant: { flex: 1, flexDirection: "row", alignItems: "center", minHeight: 44 },
  title: {
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 19,
    height: 38,
    justifyContent: "center",
    marginRight: theme.spacing.sm,
    overflow: "hidden",
    width: 38,
  },
  avatarImage: {
    height: "100%",
    width: "100%",
  },
  participantName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  contextSubtitle: {
    color: theme.colors.muted,
    fontSize: 12,
    marginTop: 1,
  },
  selectionToolbar: {
    alignItems: "center",
    flexDirection: "row",
  },
  selectionCount: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "600",
    marginHorizontal: theme.spacing.xs,
  },
}));
