import { useMutation, useQueryClient } from "@tanstack/react-query";

import { requestService } from "../../request/services/request.service";
import type { TripOrder } from "../types/trip";
import { tripOrderKeys } from "./useTripOrders";

interface UpdateTripOrderStatusesInput {
  tripUid: string;
  orders: TripOrder[];
  fromStatus: "accepted" | "shopping";
  toStatus: "shopping" | "delivering";
}

export function useUpdateTripOrderStatuses() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      tripUid,
      orders,
      fromStatus,
      toStatus,
    }: UpdateTripOrderStatusesInput) => {
      if (!tripUid.trim()) {
        throw new Error("A trip ID is required to update order statuses.");
      }

      const ordersToUpdate = orders.filter(
        (order) => order.status.trim().toLowerCase() === fromStatus,
      );
      return Promise.all(
        ordersToUpdate.map((order) =>
          requestService.updateRequestStatus(order.uid, toStatus),
        ),
      );
    },
    onSettled: async (_data, _error, { tripUid }) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: tripOrderKeys.byTrip(tripUid),
        }),
        queryClient.invalidateQueries({ queryKey: ["requests"] }),
      ]);
    },
  });
}
