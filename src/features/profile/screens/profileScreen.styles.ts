import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.screenTitle,
    fontWeight: "700",
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 14,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  retryText: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: 40,
  },
  skeletonProfileHeader: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: 16,
    paddingHorizontal: theme.spacing.sm,
  },
  skeletonProfileInfo: {
    flex: 1,
    gap: theme.spacing.xs,
    marginLeft: 20,
  },
  skeletonRating: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.xs,
  },
  skeletonMenuItem: {
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  skeletonMenuItemDivider: {
    borderTopColor: theme.colors.border,
    borderTopWidth: 1,
  },
  skeletonMenuCopy: {
    flex: 1,
    gap: 4,
  },
}));
