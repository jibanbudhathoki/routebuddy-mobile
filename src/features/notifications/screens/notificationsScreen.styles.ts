import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  header: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 52,
    marginBottom: theme.spacing.md,
  },
  backButton: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 24,
    fontWeight: "700",
  },
  markAllButton: {
    minHeight: 40,
    justifyContent: "center",
    paddingLeft: theme.spacing.xs,
  },
  markAllText: {
    color: theme.colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  headerActionPlaceholder: {
    width: 40,
  },
  listContent: {
    paddingBottom: theme.spacing.xl,
  },
  listHeader: {
    gap: theme.spacing.sm,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  separator: {
    backgroundColor: theme.colors.border,
    height: 1,
  },
  filterBar: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    flexDirection: "row",
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.xs,
  },
  filterTab: {
    alignItems: "center",
    borderRadius: theme.radius.lg,
    flex: 1,
    justifyContent: "center",
    minHeight: 34,
    paddingHorizontal: theme.spacing.xs,
  },
  activeFilterTab: {
    backgroundColor: theme.colors.primary,
  },
  filterText: {
    color: theme.colors.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  activeFilterText: {
    color: theme.colors.onPrimary,
    fontWeight: "700",
  },
  state: {
    alignItems: "center",
    flex: 1,
    gap: theme.spacing.md,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  stateMessage: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  inlineError: {
    color: theme.colors.error,
    fontSize: 12,
    lineHeight: 18,
    marginBottom: theme.spacing.sm,
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryText: {
    color: theme.colors.onPrimary,
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    flexGrow: 1,
    gap: theme.spacing.sm,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  emptyTitle: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
}));
