import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  screen: { backgroundColor: theme.colors.surface, flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  bottomSheet: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    marginTop: -32,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl * 2,
  },
  header: { marginBottom: theme.spacing.lg },
  title: { color: theme.colors.text, fontSize: 27, fontWeight: "700" },
  description: {
    color: theme.colors.muted,
    fontSize: 15,
    marginTop: theme.spacing.xs,
  },
  form: { gap: theme.spacing.md },
  icon: { color: theme.colors.text },
  inputIcon: { marginRight: theme.spacing.sm },
  termsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  termsIcon: { color: theme.colors.text },
  termsText: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  termsLink: { color: theme.colors.text, fontWeight: "600" },
  dividerContainer: {
    alignItems: "center",
    flexDirection: "row",
    marginVertical: theme.spacing.xs,
  },
  dividerLine: { backgroundColor: theme.colors.border, flex: 1, height: 1 },
  dividerText: {
    color: theme.colors.muted,
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: theme.spacing.md,
  },
  footer: { marginTop: theme.spacing.lg, paddingVertical: theme.spacing.xs },
  footerText: { color: theme.colors.muted, fontSize: 15, textAlign: "center" },
  footerLink: { color: theme.colors.text, fontWeight: "600" },
  requestError: {
    color: theme.colors.error,
    fontSize: 14,
    lineHeight: 20,
  },
}));
