import { usePaymentSuccessNavigation } from "./usePaymentSuccessNavigation";
import { useCallback, useEffect, useState } from "react";
import { BackHandler } from "react-native";
import { useStripe, type PaymentIntent } from "@stripe/stripe-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useFocusEffect, useRouter } from "expo-router";

import { ApiError } from "../../../shared/api/apiClient";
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
  fallbackTotalCost?: string;
  isTripOrder: boolean;
  nameOnCard: string;
  isFormValid: boolean;
  hasSubmitted: boolean;
  setHasSubmitted: (submitted: boolean) => void;
}

export function useCheckoutPaymentFlow({
  postId,
  clearRequestDraft,
  fallbackTotalCost,
  isTripOrder,
  nameOnCard,
  isFormValid,
  hasSubmitted,
  setHasSubmitted,
}: UseCheckoutPaymentFlowParams) {
  const router = useRouter();
  const showPaymentSuccess = usePaymentSuccessNavigation();
  const queryClient = useQueryClient();
  const { resetRequestData, setCheckoutPayment, setTripOrderConversation } =
    useRequestCreation();
  const { initiateCheckout, syncCheckout, isInitializing, error: paymentError } =
    usePayment();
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
        if (!isMounted) return;
        setSelectedMethodId(null);
        showToast(error instanceof Error ? error.message : "Could not load saved payment methods.", { title: "Saved cards unavailable", variant: "error" });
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

  const finishPayment = async () => {
    setIsConfirmingPayment(true);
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

    showPaymentSuccess(
      isTripOrder
        ? {
            orderUid: postId,
            clearRequestDraft:
              clearRequestDraft === "true" ? "true" : undefined,
          }
        : {
            resultType: "request-published",
            requestUid: postId,
            totalCost: fallbackTotalCost,
            clearRequestDraft:
              clearRequestDraft === "true" ? "true" : undefined,
          },
    );
  };

  const synchronizeRequestPayment = async () => {
    let result = await syncCheckout(postId);
    if (
      result.data.paymentRequired &&
      result.data.paymentStatus.toLowerCase() === "processing"
    ) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      result = await syncCheckout(postId);
    }

    if (result.data.paymentRequired) {
      throw new Error(
        result.data.paymentStatus.toLowerCase() === "processing"
          ? "Payment is still processing. Please wait and try again shortly."
          : "Payment was not completed. Please try another card.",
      );
    }
  };

  const handlePay = async () => {
    setHasSubmitted(true);
    try {
      if (!postId) throw new Error("No post ID provided for checkout");
      setCheckoutPayment(null);
      const checkout = await initiateCheckout({
        requestSlug: postId,
        ...(isUsingSavedCard && selectedMethodId
          ? { paymentMethodId: selectedMethodId }
          : {}),
      });

      if (
        checkout.data.paymentRequired === false ||
        checkout.data.clientSecret === null
      ) {
        await finishPayment();
        return;
      }
      if (!checkout.data.clientSecret) {
        throw new Error("Unable to retrieve payment client secret.");
      }
      if (!isAllValid) return;
      if (!process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim()) {
        throw new Error(
          "Set EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY to the publishable key for the same Stripe account and mode used by the API.",
        );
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
        checkout.data.clientSecret,
        paymentData,
      );

      if (stripeError) {
        throw new Error(stripeError.message || "Payment failed");
      }
      if (!paymentIntent) {
        throw new Error("Stripe did not return a payment result.");
      }
      if (paymentIntent.status === "Processing" && isTripOrder) {
        throw new Error(
          "Your payment is still processing. Check your order status before retrying.",
        );
      }
      if (
        paymentIntent.status !== "RequiresCapture" &&
        paymentIntent.status !== "Succeeded" &&
        paymentIntent.status !== "Processing"
      ) {
        throw new Error("Your payment was not authorized. Please try again.");
      }

      if (!isTripOrder) {
        await synchronizeRequestPayment();
      }
      await finishPayment();
    } catch (error) {
      if (
        !isTripOrder &&
        error instanceof ApiError &&
        error.status === 400 &&
        error.message.toLowerCase().includes(
          "only pending requests can be checked out",
        )
      ) {
        await queryClient.invalidateQueries({ queryKey: ["requests"] });
        setCheckoutPayment(null);
        showToast("This request no longer needs payment. Its status was refreshed.", {
          variant: "success",
        });
        if (clearRequestDraft === "true") {
          resetRequestData();
          router.replace({
            pathname: "/request-details",
            params: { uid: postId },
          });
        } else {
          router.back();
        }
        return;
      }
      showToast(
        error instanceof Error ? error.message : "Unable to complete payment.",
        { title: "Payment not completed", variant: "error" },
      );
    } finally {
      setIsConfirmingPayment(false);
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
          ? error instanceof ApiError ? error.message : `Unable to discard the unpaid order: ${error.message}`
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

  useFocusEffect(
    useCallback(() => {
      if (!isTripOrder) return;
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => {
          void abandonTripOrder();
          return true;
        },
      );
      return () => subscription.remove();
    }, [abandonTripOrder, isTripOrder]),
  );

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
