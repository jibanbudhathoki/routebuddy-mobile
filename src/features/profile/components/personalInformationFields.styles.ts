import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingBottom: 40,
  },
  sectionHeading: {
    marginBottom: theme.spacing.md,
    marginTop: theme.spacing.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  sectionDescription: {
    color: theme.colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  photoSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  photoContainer: {
    marginRight: 20,
    position: "relative",
  },
  profilePhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  photoFallback: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    justifyContent: "center",
  },
  photoModal: {
    alignItems: "center",
    backgroundColor: theme.colors.overlay,
    flex: 1,
    justifyContent: "center",
    padding: theme.spacing.lg,
  },
  photoModalClose: {
    alignItems: "center",
    alignSelf: "flex-end",
    justifyContent: "center",
    marginBottom: theme.spacing.md,
    minHeight: 44,
    minWidth: 44,
  },
  expandedPhoto: {
    height: "75%",
    width: "100%",
  },
  photoActions: {
    flex: 1,
  },
  photoButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  cityFieldContainer: {
    marginBottom: theme.spacing.md,
  },
  cityFieldLabel: {
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: theme.spacing.xs,
  },
  cityField: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.sm,
    minHeight: 56,
    paddingHorizontal: 16,
  },
  cityFieldValue: {
    color: theme.colors.text,
    flex: 1,
    fontSize: 16,
  },
  cityPlaceholder: {
    color: theme.colors.muted,
  },
  changePhotoButton: {
    borderWidth: 1,
    borderColor: theme.colors.text,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
  },
  changePhotoText: {
    fontSize: 14,
    fontWeight: "600",
    color: theme.colors.text,
  },
  disabled: {
    opacity: 0.55,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.lg,
  },
}));
