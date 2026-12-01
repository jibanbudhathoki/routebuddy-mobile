import { useCallback, useEffect, useState } from "react";
import { BackHandler } from "react-native";
import type { PaymentIntent } from "@stripe/stripe-react-native";
import { useStripe } from "@stripe/stripe-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import { useRequestCreation } from "../../request/context/RequestCreationContext";
import { requestService } from "../../request/services/request.service";
import { untrackPendingTripOrder } from "../../request/services/pendingTripOrderStorage";
import { useToast } from "../../../shared/components/ToastProvider";
import { usePayment } from "./usePayment";
import { paymentMethodsService } from "../services/paymentMethods.service";
import type { PaymentMethodItem } from "../types/paymentMethod.types";

interface UseCheckoutPaymentFlowParams {
  postId: string;
  clearRequestDraft?: string;
  isTripOrder: boolean;
  nameOnCard: string;
  isFormValid: boolean;
  hasSubmitted: boolean;
  setHasSubmitted: (submitted: boolean) => void;
}

export function useCheckoutPaymentFlow({
  postId,
  clearRequestDraft,
  isTripOrder,
  nameOnCard,
  isFormValid,
  hasSubmitted,
  setHasSubmitted,
}: UseCheckoutPaymentFlowParams) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setCheckoutPayment, setTripOrderConversation } =
    useRequestCreation();
  const { initiateCheckout, isInitializing, error: paymentError } = usePayment();
  const { confirmPayment } = useStripe();
  const { showToast } = useToast();
  const [savedMethods, setSavedMethods] = useState<PaymentMethodItem[]>([]);
  const [selectedMethodId, setSelectedMethodId] = useState<string | null>(null);
  const [isLoadingMethods, setIsLoadingMethods] = useState(true);
  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadSavedMethods = async () => {
      try {
        setIsLoadingMethods(true);
        const methods = await paymentMethodsService.getPaymentMethods();
        if (!isMounted) return;
        setSavedMethods(methods);
        const selectedMethod =
          methods.find((method) => method.isDefault) ?? methods[0];
        setSelectedMethodId(selectedMethod?.id ?? null);
      } catch (error) {
        console.warn("Could not load saved methods:", error);
        if (isMounted) setSelectedMethodId(null);
      } finally {
        if (isMounted) setIsLoadingMethods(false);
      }
    };

    void loadSavedMethods();
    return () => {
      isMounted = false;
    };
  }, []);

  const isUsingSavedCard = selectedMethodId !== null;
  const isNameValid = nameOnCard.trim().length > 0;
  const isAllValid = isUsingSavedCard || (isFormValid && isNameValid);
  const hasFailed = (hasSubmitted && !isAllValid) || Boolean(paymentError);

  const handlePay = async () => {
    setHasSubmitted(true);
    if (!isAllValid) return;

    try {
      if (!postId) throw new Error("No post ID provided for checkout");
      if (!process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim()) {
        throw new Error(
          "Set EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY to the publishable key for the same Stripe account and mode used by the API.",
        );
      }

      setCheckoutPayment(null);
      const clientSecret = (
        await initiateCheckout({
          requestSlug: postId,
          ...(isUsingSavedCard && selectedMethodId
            ? { paymentMethodId: selectedMethodId }
            : {}),
        })
      ).data.clientSecret;

      if (!clientSecret) {
        throw new Error("Unable to retrieve payment client secret.");
      }

      const paymentData: PaymentIntent.ConfirmParams = selectedMethodId
        ? {
            paymentMethodType: "Card",
            paymentMethodData: {
              paymentMethodId: selectedMethodId,
            },
          }
        : {
            paymentMethodType: "Card",
            paymentMethodData: {
              billingDetails: { name: nameOnCard.trim() },
            },
          };
      setIsConfirmingPayment(true);
      const { paymentIntent, error: stripeError } = await confirmPayment(
        clientSecret,
        paymentData,
      ).finally(() => {
        setIsConfirmingPayment(false);
      });

      if (stripeError) {
        throw new Error(stripeError.message || "Payment failed");
      }
      if (
        paymentIntent.status !== "RequiresCapture" &&
        paymentIntent.status !== "Succeeded"
      ) {
        throw new Error(
          paymentIntent.status === "Processing"
            ? "Your payment is still processing. Check your request status before retrying."
            : "Your payment was not authorized. Please try again.",
        );
      }

      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      setCheckoutPayment(null);
      if (isTripOrder) {
        try {
          await untrackPendingTripOrder(postId);
        } catch (storageError) {
          showToast(
            storageError instanceof Error
              ? `Payment succeeded, but local order cleanup could not be updated: ${storageError.message}`
              : "Payment succeeded, but local order cleanup could not be updated.",
            { title: "Payment successful", variant: "error" },
          );
        }
      }
      router.push({
        pathname: "/(modals)/request/payment-success",
        params: {
          ...(isTripOrder
            ? { orderUid: postId }
            : { resultType: "request-published", requestUid: postId }),
          clearRequestDraft:
            clearRequestDraft === "true" ? "true" : undefined,
        },
      });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to complete payment.",
      );
    }
  };

  const abandonTripOrder = useCallback(async () => {
    if (!postId || !isTripOrder || isInitializing) return;
    if (isConfirmingPayment) {
      showToast("Payment is processing. Please wait before leaving checkout.", {
        title: "Payment in progress",
        variant: "info",
      });
      return;
    }
    try {
      await requestService.cancelTripOrder(postId);
      await untrackPendingTripOrder(postId);
      await queryClient.invalidateQueries({ queryKey: ["requests"] });
      setCheckoutPayment(null);
      setTripOrderConversation(null);
      router.back();
    } catch (error) {
      showToast(
        error instanceof Error
          ? `Unable to discard the unpaid order: ${error.message}`
          : "Unable to discard the unpaid order. Please try again.",
        { title: "Order not cancelled", variant: "error" },
      );
    }
  }, [
    isInitializing,
    isConfirmingPayment,
    isTripOrder,
    postId,
    queryClient,
    router,
    setCheckoutPayment,
    setTripOrderConversation,
    showToast,
  ]);

  useEffect(() => {
    if (!isTripOrder) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        void abandonTripOrder();
        return true;
      },
    );
    return () => subscription.remove();
  }, [abandonTripOrder, isTripOrder]);

  return {
    abandonTripOrder,
    handlePay,
    hasFailed,
    isConfirmingPayment,
    isInitializing,
    isLoadingMethods,
    savedMethods,
    selectedMethodId,
    setSelectedMethodId,
  };
}
