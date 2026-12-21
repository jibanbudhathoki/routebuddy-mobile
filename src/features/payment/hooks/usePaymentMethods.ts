import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useStripe } from "@stripe/stripe-react-native";
import { paymentMethodsService } from "../services/paymentMethods.service";
import {
  PaymentMethodItem,
  AddPaymentMethodInput,
} from "../types/paymentMethod.types";
import { useToast } from "../../../shared/components/ToastProvider";
import { paymentMethodNameStorage } from "../services/paymentMethodNameStorage";

const PAYMENT_METHODS_QUERY_KEY = ["paymentMethods"];

export function usePaymentMethods() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const { confirmSetupIntent } = useStripe();

  const [selectedMethodForMenu, setSelectedMethodForMenu] =
    useState<PaymentMethodItem | null>(null);

  const {
    data: paymentMethods = [],
    isLoading,
    isRefetching,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: PAYMENT_METHODS_QUERY_KEY,
    queryFn: paymentMethodsService.getPaymentMethods,
  });

  const defaultPaymentMethod = paymentMethods.find((pm) => pm.isDefault);
  const savedPaymentMethods = paymentMethods.filter((pm) => !pm.isDefault);

  const setDefaultMutation = useMutation({
    mutationFn: async (id: string) => {
      await paymentMethodsService.setDefaultPaymentMethod(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAYMENT_METHODS_QUERY_KEY });
      showToast("Default payment method updated successfully.", {
        title: "Default updated",
        variant: "success",
      });
      setSelectedMethodForMenu(null);
    },
    onError: (err: any) => {
      showToast(err?.message || "Failed to update default payment method.", {
        title: "Error",
        variant: "error",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await paymentMethodsService.deletePaymentMethod(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAYMENT_METHODS_QUERY_KEY });
      showToast("Payment method removed successfully.", {
        title: "Removed",
        variant: "success",
      });
      setSelectedMethodForMenu(null);
    },
    onError: (err: any) => {
      showToast(err?.message || "Failed to remove payment method.", {
        title: "Error",
        variant: "error",
      });
    },
  });

  const addMutation = useMutation({
    mutationFn: async (input: AddPaymentMethodInput) => {
      if (!process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim()) {
        throw new Error(
          "Set EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY to the publishable key for the same Stripe account and mode used by the API.",
        );
      }

      const setupIntentRes = await paymentMethodsService.createSetupIntent();
      if (!setupIntentRes?.clientSecret) {
        throw new Error("Unable to retrieve payment setup token.");
      }

      const { setupIntent, error: stripeError } = await confirmSetupIntent(
        setupIntentRes.clientSecret,
        {
          paymentMethodType: "Card",
          paymentMethodData: {
            billingDetails: {
              name: input.holderName,
              address: {
                country: input.countryCode,
              },
            },
          },
        },
      );

      if (stripeError) {
        if (/no such setup.?intent/i.test(stripeError.message)) {
          throw new Error(
            "Stripe could not find this SetupIntent. Make sure the app publishable key and API secret key belong to the same Stripe account and both use test mode or both use live mode.",
          );
        }
        throw new Error(
          stripeError.message || "Failed to save card with Stripe.",
        );
      }
      if (!setupIntent) {
        throw new Error("Stripe did not confirm the card setup.");
      }

      return setupIntent;
    },
    onSuccess: async (setupIntent, input) => {
      const paymentMethodId =
        setupIntent.paymentMethodId ?? setupIntent.paymentMethod?.id;
      let holderNameSaved = false;

      if (paymentMethodId) {
        try {
          await paymentMethodNameStorage.saveHolderName(
            paymentMethodId,
            input.holderName,
          );
          holderNameSaved = true;
        } catch (failure) {
          showToast(
            failure instanceof Error
              ? `Card saved, but its name could not be stored: ${failure.message}`
              : "Card saved, but its name could not be stored.",
            { title: "Card name unavailable", variant: "error" },
          );
        }
      }

      await queryClient.invalidateQueries({
        queryKey: PAYMENT_METHODS_QUERY_KEY,
      });

      if (holderNameSaved) {
        showToast("New card added successfully.", {
          title: "Card Added",
          variant: "success",
        });
      } else if (!paymentMethodId) {
        showToast("Card saved, but Stripe did not return its payment method ID.", {
          title: "Card name unavailable",
          variant: "error",
        });
      }
    },
    onError: (err: any) => {
      showToast(err?.message || "Failed to add payment method.", {
        title: "Error",
        variant: "error",
      });
    },
  });

  const openMenu = useCallback((item: PaymentMethodItem) => {
    setSelectedMethodForMenu(item);
  }, []);

  const closeMenu = useCallback(() => {
    setSelectedMethodForMenu(null);
  }, []);

  return {
    paymentMethods,
    defaultPaymentMethod,
    savedPaymentMethods,
    isLoading,
    isRefetching,
    error:
      queryError instanceof Error
        ? queryError.message
        : queryError
          ? "Failed to load payment methods."
          : null,
    refetch,
    selectedMethodForMenu,
    openMenu,
    closeMenu,
    setDefault: setDefaultMutation.mutateAsync,
    deletePaymentMethod: deleteMutation.mutateAsync,
    addPaymentMethod: addMutation.mutateAsync,
    isSubmitting:
      addMutation.isPending ||
      setDefaultMutation.isPending ||
      deleteMutation.isPending,
  };
}
