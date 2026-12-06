import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: theme.spacing.xl,
  },
  backButton: {
    alignItems: "flex-start",
    justifyContent: "center",
    minHeight: 44,
    width: 44,
  },
  card: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    marginTop: theme.spacing.xl,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
    width: "100%",
  },
  emailIconCircle: {
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderRadius: 60,
    height: 84,
    justifyContent: "center",
    marginBottom: theme.spacing.lg,
    width: 84,
  },
  title: {
    color: theme.colors.text,
    fontSize: 27,
    fontWeight: "700",
    marginBottom: theme.spacing.md,
    textAlign: "center",
  },
  description: {
    color: theme.colors.muted,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },
  email: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: theme.spacing.lg,
    textAlign: "center",
  },
  codeEntry: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: theme.spacing.sm,
    justifyContent: "center",
    position: "relative",
  },
  codeCell: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flex: 1,
    height: 56,
    justifyContent: "center",
    maxWidth: 58,
  },
  errorCodeCell: {
    borderColor: theme.colors.error,
  },
  activeCodeCell: {
    borderColor: theme.colors.primaryAccent,
    borderWidth: 2,
  },
  codeDigit: {
    color: theme.colors.text,
    fontSize: 24,
    fontWeight: "600",
  },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
  },
  passwordFields: {
    alignSelf: "stretch",
    gap: theme.spacing.md,
    marginTop: theme.spacing.lg,
  },
  passwordToggle: {
    padding: theme.spacing.xs,
  },
  fieldError: {
    alignSelf: "stretch",
    color: theme.colors.error,
    fontSize: 13,
    marginTop: theme.spacing.xs,
  },
  verifyButton: {
    marginTop: theme.spacing.md,
  },
  icon: {
    color: theme.colors.text,
  },
}));
