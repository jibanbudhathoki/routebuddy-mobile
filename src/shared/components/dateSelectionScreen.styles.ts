import { StyleSheet } from "react-native-unistyles";

export const dateSelectionScreenStyles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  headerButton: {
    padding: theme.spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  titleSection: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.muted,
  },
  timeSelection: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  timeLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  timeButton: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 54,
    paddingHorizontal: theme.spacing.md,
  },
  timeButtonPressed: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primaryAccent,
  },
  timeIcon: {
    color: theme.colors.text,
  },
  timeValue: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  timePlaceholder: {
    color: theme.colors.muted,
    fontWeight: "500",
  },
  footer: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
}));
