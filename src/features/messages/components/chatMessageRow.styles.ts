import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  messageRow: {
    alignItems: "flex-end",
    flexDirection: "row",
    marginBottom: theme.spacing.xs,
  },
  messageRowOther: {
    justifyContent: "flex-start",
  },
  messageRowMine: {
    justifyContent: "flex-end",
  },
  messageColumn: {
    maxWidth: "84%",
  },
  messageColumnOffer: {
    flexGrow: 1,
  },
  messageColumnOther: {
    alignItems: "flex-start",
  },
  messageColumnMine: {
    alignItems: "flex-end",
  },
  bubble: {
    borderRadius: 18,
    borderWidth: 0,
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.xs,
    paddingBottom: theme.spacing.xs,
  },
  incomingBubble: {
    backgroundColor: theme.colors.surface,
    borderBottomLeftRadius: 4,
    marginLeft: theme.spacing.xs,
  },
  outgoingBubble: {
    backgroundColor: theme.colors.primarySoft,
    borderBottomRightRadius: 4,
    marginRight: theme.spacing.xs,
  },
  selectedBubble: {
    borderColor: theme.colors.primaryAccent,
    borderWidth: 2,
    paddingRight: theme.spacing.lg,
  },
  selectedMark: {
    position: "absolute",
    right: 4,
    top: 4,
  },
  messageText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  sharedLinkButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  sharedLinkText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  messageReplyQuote: {
    borderLeftColor: theme.colors.primaryAccent,
    borderLeftWidth: 2,
    marginBottom: theme.spacing.xs,
    paddingLeft: theme.spacing.xs,
  },
  messageReplyName: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  messageReplyText: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
    marginTop: 2,
  },
  messageMeta: {
    alignItems: "center",
    alignSelf: "flex-end",
    flexDirection: "row",
    gap: 4,
    marginLeft: theme.spacing.md,
    marginTop: 1,
    minHeight: 14,
  },
  reactionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    marginTop: 3,
  },
  reactionBadge: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
  },
  reactionText: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
  },
  messageTime: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
}));
