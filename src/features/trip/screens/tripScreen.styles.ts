import { StyleSheet } from 'react-native-unistyles';

export const styles = StyleSheet.create((theme) => ({
  content: {
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  title: {
    color: theme.colors.text,
    fontSize: theme.typography.screenTitle,
    fontWeight: '700',
  },
  segmentControl: {
    borderColor: theme.colors.primaryAccent,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
    overflow: 'hidden',
  },
  requestSegmentControl: {
    borderColor: theme.colors.requestAccent,
  },
  segment: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: theme.spacing.xs,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: theme.spacing.xs,
  },
  activeTripSegment: {
    backgroundColor: theme.colors.primary,
  },
  activeRequestSegment: {
    backgroundColor: theme.colors.request,
  },
  segmentLabel: {
    color: theme.colors.text,
    fontSize: theme.typography.caption,
    fontWeight: '500',
  },
  activeSegmentLabel: {
    color: theme.colors.onPrimary,
  },
  assignedCountBadge: {
    alignItems: 'center',
    backgroundColor: theme.colors.requestSoft,
    borderRadius: theme.radius.sm,
    minWidth: 22,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
  },
  assignedCountText: {
    color: theme.colors.requestSoftText,
    fontSize: theme.typography.compact,
    fontWeight: '700',
  },
  activeAssignedCountBadge: {
    backgroundColor: theme.colors.onPrimary,
  },
  activeAssignedCountText: {
    color: theme.colors.requestAccent,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  sectionTitleGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
  },
  tripList: {
    gap: theme.spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    gap: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  emptyStateTitle: {
    color: theme.colors.text,
    fontSize: theme.typography.sectionTitle,
    fontWeight: '700',
  },
  emptyStateText: {
    color: theme.colors.muted,
    fontSize: theme.typography.caption,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.sm,
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  retryButtonText: {
    color: theme.colors.onPrimary,
    fontSize: theme.typography.caption,
    fontWeight: '600',
  },
}));
