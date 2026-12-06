import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  screen: {
    backgroundColor: theme.colors.background,
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 56,
    paddingHorizontal: theme.spacing.sm,
  },
  backButton: {
    alignItems: "center",
    height: 42,
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    textAlign: "center",
  },
  content: {
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  intro: {
    color: theme.colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  devicePermissionNotice: {
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  devicePermissionCopy: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  deviceSettingsButton: {
    alignSelf: "flex-start",
    paddingVertical: theme.spacing.xs,
  },
  previewNotice: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    flexDirection: "row",
    gap: theme.spacing.sm,
    padding: theme.spacing.sm,
  },
  previewText: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  retryText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "700",
  },
  section: {
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.sm,
  },
  optionRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 76,
    paddingVertical: theme.spacing.sm,
  },
  optionDivider: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
  },
  optionIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  optionCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  optionTitle: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  optionDescription: {
    color: theme.colors.muted,
    fontSize: 12,
    lineHeight: 16,
  },
}));
