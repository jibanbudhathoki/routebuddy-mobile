import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.text,
  },
  headerSpacer: {
    width: 44,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xl + 20,
    gap: theme.spacing.lg,
  },
  headlineSection: {
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.muted,
    lineHeight: 20,
  },
  availableBox: {
    backgroundColor: theme.colors.successSoft,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  availableTextCol: {
    gap: 4,
  },
  availableLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.success,
  },
  availableAmount: {
    fontSize: 32,
    fontWeight: "800",
    color: theme.colors.success,
  },
  dollarCircle: {
    justifyContent: "center",
    alignItems: "center",
  },
  formSection: {
    gap: 8,
  },
  amountHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  maxButtonText: {
    color: theme.colors.primaryAccent,
    fontSize: 13,
    fontWeight: "700",
  },
  currencyPrefix: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
    marginRight: 6,
  },
  helperText: {
    fontSize: 12,
    color: theme.colors.muted,
    marginTop: -2,
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text,
  },
  inputWrapper: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    height: 52,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  inputIcon: {
    marginRight: theme.spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.text,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.error,
    fontWeight: "500",
  },
  actionSection: {
    gap: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  submitButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    height: theme.sizes.actionButtonHeight,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: theme.colors.onPrimary,
    fontSize: 16,
    fontWeight: "700",
  },
  securityRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.muted,
    lineHeight: 18,
  },
}));
