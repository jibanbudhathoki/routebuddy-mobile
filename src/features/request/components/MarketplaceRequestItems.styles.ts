import { StyleSheet } from "react-native-unistyles";

export const styles = StyleSheet.create((theme) => ({
  itemsSection: {
    gap: theme.spacing.xs,
  },
  sectionHeading: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: "700",
  },
  table: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  tableRow: {
    alignItems: "stretch",
    flexDirection: "row",
    minHeight: 48,
  },
  tableHeaderRow: {
    backgroundColor: theme.colors.primarySoft,
    minHeight: 42,
  },
  cell: {
    alignItems: "center",
    borderRightColor: theme.colors.border,
    borderRightWidth: 1,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  numberColumn: {
    width: "10%",
  },
  itemColumn: {
    width: "25%",
  },
  descriptionColumn: {
    width: "41%",
  },
  priceColumn: {
    width: "24%",
  },
  lastColumn: {
    borderRightWidth: 0,
  },
  headerText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
  },
  numberText: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    textAlign: "center",
  },
  itemName: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
    width: "100%",
  },
  description: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    lineHeight: 16,
    textAlign: "center",
    width: "100%",
  },
  price: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: "700",
    textAlign: "center",
    width: "100%",
  },
  rowDivider: {
    borderBottomColor: theme.colors.border,
    borderBottomWidth: 1,
  },
  emptyItemsCard: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    padding: theme.spacing.md,
  },
  emptyItems: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    padding: theme.spacing.md,
    textAlign: "center",
  },
  subtotalCard: {
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: theme.spacing.xs,
    minHeight: 52,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: theme.spacing.xs,
  },
  tagIcon: {
    alignItems: "center",
    backgroundColor: theme.colors.primarySoft,
    borderRadius: 18,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  subtotalDetails: {
    flex: 1,
    gap: 3,
  },
  subtotalLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.compact,
    fontWeight: "700",
  },
  subtotalCount: {
    color: theme.colors.muted,
    fontWeight: "400",
  },
  estimateNote: {
    color: theme.colors.muted,
    fontSize: theme.typography.compact,
  },
  subtotalAmount: {
    color: theme.colors.text,
    fontSize: theme.typography.body,
    fontWeight: "800",
  },
}));
