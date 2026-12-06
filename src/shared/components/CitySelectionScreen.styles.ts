import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  container: {
    backgroundColor: theme.colors.surface,
    flex: 1,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  headerButton: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  scrollContent: {
    paddingBottom: theme.spacing.xl,
    paddingHorizontal: theme.spacing.sm,
  },
  titleSection: {
    marginBottom: theme.spacing.lg,
    marginTop: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.heading,
    fontWeight: "700",
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    color: theme.colors.muted,
    fontSize: theme.typography.body,
  },
  searchContainer: {
    marginBottom: theme.spacing.lg,
  },
  listLabel: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    marginBottom: theme.spacing.sm,
  },
  cityRow: {
    alignItems: "center",
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  cityRowSelected: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primaryAccent,
  },
  cityName: {
    color: theme.colors.text,
    flex: 1,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  emptyText: {
    color: theme.colors.muted,
    marginTop: theme.spacing.lg,
    textAlign: "center",
  },
  retryText: {
    color: theme.colors.primaryAccent,
    fontSize: theme.typography.body,
    fontWeight: "600",
  },
  footer: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
}));
