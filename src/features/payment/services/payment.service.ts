import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../shared/api/apiEndpoints";
import type {
  CreatePaymentIntentRequest,
  PaymentIntentResponse,
  PaymentHistoryItem,
  CheckoutRequest,
  CheckoutResponse,
  CheckoutSyncResponse,
  ConfirmDeliveryResponse,
  PaymentDetail,
} from "../types/payment.types";
import { paymentHistoryResponseSchema } from "../validations/paymentHistory";
import {
  checkoutRequestSchema,
  checkoutResponseSchema,
} from "../validations/checkout";
import {
  checkoutSyncRequestSchema,
  checkoutSyncResponseSchema,
} from "../validations/checkoutSync";
import {
  confirmDeliveryRequestSchema,
  confirmDeliveryResponseSchema,
} from "../validations/confirmDelivery";
import { paymentDetailResponseSchema } from "../validations/paymentDetail";
import {
  createPaymentIntentRequestSchema,
  paymentIntentResponseSchema,
} from "../validations/paymentIntent";

export const paymentService = {

  createPaymentIntent: async (
    data: CreatePaymentIntentRequest,
  ): Promise<PaymentIntentResponse> => {
    const parsedRequest = createPaymentIntentRequestSchema.safeParse(data);
    if (!parsedRequest.success) {
      throw new Error(
        parsedRequest.error.issues[0]?.message ??
          "The payment intent request was invalid.",
      );
    }

    const response = await apiRequest<unknown>(apiEndpoints.payments.intent, {
      method: "POST",
      body: parsedRequest.data,
    });

    const parsedResponse = paymentIntentResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The payment intent response was invalid.",
      );
    }

    return parsedResponse.data.data;
  },

  /**
   * GET /api/v1/payments/history
   * Get payment transaction history for authenticated user
   */
  getPaymentHistory: async (): Promise<PaymentHistoryItem[]> => {
    const response = await apiRequest<unknown>(apiEndpoints.payments.history, {
      method: "GET",
    });

    const parsedResponse = paymentHistoryResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The payment history response was invalid.",
      );
    }

    return parsedResponse.data;
  },

  initiateCheckout: async (
    request: CheckoutRequest,
  ): Promise<CheckoutResponse> => {
    const parsedRequest = checkoutRequestSchema.safeParse(request);
    if (!parsedRequest.success) {
      throw new Error(
        parsedRequest.error.issues[0]?.message ??
          "The checkout request was invalid.",
      );
    }

    const response = await apiRequest<unknown>(
      apiEndpoints.payments.checkout,
      {
        method: "POST",
        body: parsedRequest.data,
      },
    );

    if (
      typeof response === "object" &&
      response !== null &&
      "success" in response &&
      response.success === false
    ) {
      throw new Error(
        "message" in response && typeof response.message === "string"
          ? response.message
          : "Unable to initialize checkout.",
      );
    }

    const parsedResponse = checkoutResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The checkout response was invalid.",
      );
    }

    return parsedResponse.data;
  },

  syncCheckout: async (
    requestSlug: string,
  ): Promise<CheckoutSyncResponse> => {
    const parsedRequest = checkoutSyncRequestSchema.safeParse({ requestSlug });
    if (!parsedRequest.success) {
      throw new Error(
        parsedRequest.error.issues[0]?.message ??
          "The checkout sync request was invalid.",
      );
    }

    const response = await apiRequest<unknown>(
      apiEndpoints.payments.checkoutSync,
      {
        method: "POST",
        body: parsedRequest.data,
      },
    );

    if (
      typeof response === "object" &&
      response !== null &&
      "success" in response &&
      response.success === false
    ) {
      throw new Error(
        "message" in response && typeof response.message === "string"
          ? response.message
          : "Unable to synchronize checkout.",
      );
    }

    const parsedResponse = checkoutSyncResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The checkout sync response was invalid.",
      );
    }

    return parsedResponse.data;
  },

  confirmDelivery: async (
    requestSlug: string,
  ): Promise<ConfirmDeliveryResponse> => {
    const parsedRequest = confirmDeliveryRequestSchema.safeParse({
      requestSlug,
    });
    if (!parsedRequest.success) {
      throw new Error(
        parsedRequest.error.issues[0]?.message ??
          "The delivery confirmation request was invalid.",
      );
    }

    const response = await apiRequest<unknown>(
      apiEndpoints.payments.confirmDelivery,
      {
        method: "POST",
        body: parsedRequest.data,
      },
    );

    const parsedResponse =
      confirmDeliveryResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The delivery confirmation response was invalid.",
      );
    }

    return parsedResponse.data;
  },


  getPaymentById: async (id: string): Promise<PaymentDetail> => {
    const endpoint = apiEndpoints.payments.paymentDetail.replace(
      ":id",
      encodeURIComponent(id),
    );
    const response = await apiRequest<unknown>(endpoint, {
      method: "GET",
    });

    const parsedResponse = paymentDetailResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The payment detail response was invalid.",
      );
    }

    return parsedResponse.data;
  },
};
