import { usePaymentSuccessNavigation } from "../../payment/hooks/usePaymentSuccessNavigation";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";

import type { Address } from "../../../shared/address/types/address";
import { useRequestCreation } from "../context/RequestCreationContext";
import { useCreateTripOrder } from "./useCreateTripOrder";
import type { RequestItem } from "../types/request";
import type { TripDetailsResponse } from "../../trip/types/trip";
import { createTripOrderSchema } from "../validations/createTripOrder";
import { requestService } from "../services/request.service";
import { trackPendingTripOrder } from "../services/pendingTripOrderStorage";
import { normalizeItemQuantity } from "../../../shared/utils/pricing";

interface SubmitTripOrderOptions {
  trip?: TripDetailsResponse;
  selectedAddress?: Address;
  items: RequestItem[];
  notes: string;
}

export function useBuildTripOrderSubmission() {
  const router = useRouter();
  const showPaymentSuccess = usePaymentSuccessNavigation();
  const queryClient = useQueryClient();
  const { updateRequestData, setTripOrderConversation, setCheckoutPayment } =
    useRequestCreation();
  const createTripOrder = useCreateTripOrder();
  const [submitError, setSubmitError] = useState("");

  const submitOrder = async ({
    trip,
    selectedAddress,
    items,
    notes,
  }: SubmitTripOrderOptions) => {
    if (!trip || !selectedAddress) {
      setSubmitError("Choose a delivery address before continuing.");
      return;
    }

    const payload = {
      tripUid: trip.uid,
      stores: trip.stores.map((store) => store.uid),
      items: items.map((item) => ({
        item: item.name,
        description: item.description,
        estimatePrice: Number(item.estimatedPrice),
        quantity: normalizeItemQuantity(item.quantity),
      })),
      deliveryAddress: selectedAddress.uid,
      notes: notes.trim(),
    };
    const validation = createTripOrderSchema.safeParse(payload);
    if (!validation.success) {
      setSubmitError(
        validation.error.issues[0]?.message ?? "Check your order details.",
      );
      return;
    }

    setSubmitError("");
    try {
      const response = await createTripOrder.mutateAsync(validation.data);
      const checkoutId = response.data.postId;
      updateRequestData({
        stores: validation.data.stores,
        deliveryAddress: selectedAddress.uid,
        deliveryCityUid: selectedAddress.cityUid,
        itemsInstructions: notes.trim(),
        dayNeeded: trip.departureAt,
        latestDeliveryTime: trip.deliveryLatestBy,
        items,
      });
      setTripOrderConversation({
        orderUid: checkoutId,
        tripUid: trip.uid,
        driverUid: trip.driver.uid,
        items,
        total: response.data.totalCost,
        notes: notes.trim(),
        neededBy: trip.departureAt,
        latestDeliveryBy: trip.deliveryLatestBy,
        storeNames: trip.stores.map((store) => store.name),
        origin: trip.origin,
        destination: trip.destination,
        deliveryCity: selectedAddress.city?.name ?? "",
        deliveryProvince: selectedAddress.province?.name ?? "",
      });

      if (response.data.status === "open") {
        setCheckoutPayment(null);
        await queryClient.invalidateQueries({ queryKey: ["requests"] });
        showPaymentSuccess({ orderUid: checkoutId, clearRequestDraft: "true" });
        return;
      }

      if (response.data.status !== "pending") {
        throw new Error(
          `Unsupported trip order status: ${response.data.status}.`,
        );
      }

      try {
        await trackPendingTripOrder(checkoutId);
      } catch (storageError) {
        try {
          await requestService.cancelTripOrder(checkoutId);
        } catch (cancelError) {
          throw new Error(
            `Unable to track or discard the unpaid order: ${
              cancelError instanceof Error
                ? cancelError.message
                : "Please contact support."
            }`,
          );
        }
        throw storageError;
      }

      setCheckoutPayment(
        response.data.payment
          ? {
              requestUid: checkoutId,
              clientSecret: response.data.payment.clientSecret,
            }
          : null,
      );
      router.push({
        pathname: "/(modals)/request/checkout",
        params: { postId: checkoutId },
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to create your order.",
      );
    }
  };

  return {
    submitError,
    isSubmitting: createTripOrder.isPending,
    submitOrder,
  };
}
