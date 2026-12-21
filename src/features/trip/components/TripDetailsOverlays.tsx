import { TripOptionsSheet, type TripOptionAction } from "./TripOptionsSheet";
import { DeleteTripConfirmationModal } from "./DeleteTripConfirmationModal";
import type { TripStatus } from "../types/trip";

interface TripDetailsOverlaysProps {
  showOptions: boolean;
  acceptsNewOrders: boolean;
  isUpdatingOrderAvailability: boolean;
  tripStatus: string;
  isUpdatingTripStatus: boolean;
  pendingTripStatus?: TripStatus;
  onCloseOptions: () => void;
  onToggleOrderAvailability: (closed: boolean) => void;
  onUpdateTripStatus: (status: TripStatus) => void;
  onSelectOption: (action: TripOptionAction) => void;
  showDeleteConfirmation: boolean;
  isDeleting: boolean;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}

export function TripDetailsOverlays({
  showOptions,
  acceptsNewOrders,
  isUpdatingOrderAvailability,
  tripStatus,
  isUpdatingTripStatus,
  pendingTripStatus,
  onCloseOptions,
  onToggleOrderAvailability,
  onUpdateTripStatus,
  onSelectOption,
  showDeleteConfirmation,
  isDeleting,
  onCancelDelete,
  onConfirmDelete,
}: TripDetailsOverlaysProps) {
  return (
    <>
      <TripOptionsSheet
        visible={showOptions}
        acceptsNewOrders={acceptsNewOrders}
        isUpdatingOrderAvailability={isUpdatingOrderAvailability}
        tripStatus={tripStatus}
        isUpdatingTripStatus={isUpdatingTripStatus}
        pendingTripStatus={pendingTripStatus}
        onClose={onCloseOptions}
        onToggleOrderAvailability={onToggleOrderAvailability}
        onUpdateTripStatus={onUpdateTripStatus}
        onSelect={onSelectOption}
      />
      <DeleteTripConfirmationModal
        visible={showDeleteConfirmation}
        isDeleting={isDeleting}
        onCancel={onCancelDelete}
        onConfirm={onConfirmDelete}
      />
    </>
  );
}
