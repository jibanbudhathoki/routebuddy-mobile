import { StyleSheet } from "react-native-unistyles";

export const timeSelectionModalStyles = StyleSheet.create((theme) => ({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderWidth: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
  },
  dragIndicator: {
    alignSelf: "center",
    backgroundColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    height: 4,
    marginBottom: theme.spacing.md,
    width: 40,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  headerIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.sm,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  title: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
  },
  timeDisplay: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: theme.radius.md,
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  timeInput: {
    color: theme.colors.text,
    borderRadius: theme.radius.sm,
    flexShrink: 0,
    fontSize: 36,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
    width: 64,
    height: 56,
    overflow: "hidden",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs / 2,
    textAlign: "center",
    textAlignVertical: "center",
  },
  timeInputFocused: {
    backgroundColor: theme.colors.primary,
    color: theme.colors.onPrimary,
  },
  timeSeparator: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: "700",
  },
  periodSelector: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.controlBorder,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    marginLeft: theme.spacing.sm,
    padding: theme.spacing.xs / 2,
  },
  periodButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm - 2,
    minWidth: 42,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  periodButtonSelected: {
    backgroundColor: theme.colors.primary,
  },
  periodLabel: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  periodLabelSelected: {
    color: theme.colors.onPrimary,
  },
  helperText: {
    color: theme.colors.muted,
    fontSize: 12,
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  actionButton: {
    alignItems: "center",
    borderRadius: theme.radius.sm,
    flex: 1,
    justifyContent: "center",
    minHeight: 48,
  },
  actionButtonDisabled: {
    opacity: 0.5,
  },
  cancelButton: {
    backgroundColor: theme.colors.primarySoft,
  },
  cancelButtonPressed: {
    opacity: 0.8,
  },
  cancelLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  confirmButton: {
    backgroundColor: theme.colors.primary,
  },
  confirmButtonPressed: {
    backgroundColor: theme.colors.primaryRaised,
  },
  confirmLabel: {
    color: theme.colors.onPrimary,
    fontSize: 14,
    fontWeight: "700",
  },
}));
