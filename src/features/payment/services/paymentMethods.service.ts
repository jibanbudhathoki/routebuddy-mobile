import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../shared/api/apiEndpoints";
import {
  PaymentMethodItem,
  ApiPaymentMethod,
  SetupIntentResponse,
  mapApiPaymentMethod,
} from "../types/paymentMethod.types";
import { setupIntentResponseSchema } from "../validations/setupIntent";
import { paymentMethodsResponseSchema } from "../validations/paymentMethodsResponse";
import { deletePaymentMethodResponseSchema } from "../validations/deletePaymentMethodResponse";
import { setDefaultPaymentMethodResponseSchema } from "../validations/setDefaultPaymentMethodResponse";
import { paymentMethodNameStorage } from "./paymentMethodNameStorage";

export const paymentMethodsService = {
  getPaymentMethods: async (): Promise<PaymentMethodItem[]> => {
    const response = await apiRequest<unknown>(apiEndpoints.payments.methods, {
      method: "GET",
    });

    const parsedResponse = paymentMethodsResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The payment methods response was invalid.",
      );
    }

    const methods: ApiPaymentMethod[] = parsedResponse.data;
    return Promise.all(
      methods.map(async (method) => {
        const paymentMethod = mapApiPaymentMethod(method);
        if (paymentMethod.holderName) return paymentMethod;

        const holderName = await paymentMethodNameStorage.getHolderName(
          paymentMethod.id,
        );
        return holderName ? { ...paymentMethod, holderName } : paymentMethod;
      }),
    );
  },

  createSetupIntent: async (): Promise<SetupIntentResponse> => {
    const response = await apiRequest<unknown>(
      apiEndpoints.payments.setupIntent,
      {
        method: "POST",
      },
    );
    const parsedResponse = setupIntentResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The setup intent response was invalid.",
      );
    }

    return parsedResponse.data;
  },

  setDefaultPaymentMethod: async (id: string): Promise<void> => {
    const endpoint = apiEndpoints.payments.setDefaultMethod.replace(
      ":id",
      encodeURIComponent(id),
    );
    const response = await apiRequest<unknown>(endpoint, {
      method: "PUT",
    });
    const parsedResponse =
      setDefaultPaymentMethodResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The default payment method response was invalid.",
      );
    }
    if (parsedResponse.data !== id) {
      throw new Error(
        "The server did not confirm the requested default payment method.",
      );
    }
  },

  deletePaymentMethod: async (id: string): Promise<void> => {
    const endpoint = apiEndpoints.payments.deleteMethod.replace(
      ":id",
      encodeURIComponent(id),
    );
    const response = await apiRequest<unknown>(endpoint, {
      method: "DELETE",
    });
    const parsedResponse =
      deletePaymentMethodResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The deleted payment method response was invalid.",
      );
    }
    if (parsedResponse.data !== id) {
      throw new Error(
        "The server did not confirm deletion of the requested payment method.",
      );
    }
  },
};
