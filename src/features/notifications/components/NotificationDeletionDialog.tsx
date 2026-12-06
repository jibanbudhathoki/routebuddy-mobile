import { ConfirmationDialog } from "../../../shared/components/ConfirmationDialog";
import type { AppNotification } from "../types/notification";

export type NotificationDeletionTarget =
  | { type: "all" }
  | { type: "single"; notification: AppNotification }
  | null;

interface NotificationDeletionDialogProps {
  target: NotificationDeletionTarget;
  isLoading: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function NotificationDeletionDialog({
  target,
  isLoading,
  onCancel,
  onConfirm,
}: NotificationDeletionDialogProps) {
  return (
    <ConfirmationDialog
      visible={target !== null}
      title={
        target?.type === "single"
          ? "Delete notification?"
          : "Delete all notifications?"
      }
      message={
        target?.type === "single"
          ? `This will permanently remove "${target.notification.title}".`
          : "This will permanently remove all your notifications."
      }
      icon="delete-outline"
      confirmLabel={target?.type === "single" ? "Delete" : "Delete all"}
      cancelLabel="Cancel"
      isLoading={isLoading}
      destructive
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}
