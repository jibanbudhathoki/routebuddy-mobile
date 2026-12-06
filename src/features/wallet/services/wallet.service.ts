import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../shared/api/apiEndpoints";
import {
  WalletBalance,
  WalletActivity,
  WithdrawalResult,
  ApiWalletSummary,
  ApiWalletActivity,
  WithdrawalRequestItem,
  mapApiWalletSummary,
  mapApiWalletActivity,
} from "../types/wallet.types";
import { withdrawalResponseSchema } from "../validations/withdrawalResponse.schema";
import { withdrawalRequestsResponseSchema } from "../validations/withdrawalRequests.schema";
import { walletSummaryResponseSchema } from "../validations/walletSummary.schema";
import { walletActivityResponseSchema } from "../validations/walletActivity.schema";
import { withdrawSchema } from "../validations/withdraw.schema";

export const walletService = {
  getBalance: async (): Promise<WalletBalance> => {
    const response = await apiRequest<unknown>(
      apiEndpoints.payments.walletSummary,
      {
        method: "GET",
      },
    );

    const parsedResponse = walletSummaryResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The wallet summary response was invalid.",
      );
    }

    const summary: ApiWalletSummary = parsedResponse.data;
    return mapApiWalletSummary(summary);
  },

  getActivities: async (): Promise<WalletActivity[]> => {
    const response = await apiRequest<unknown>(
      apiEndpoints.payments.walletActivity,
      {
        method: "GET",
      },
    );

    const parsedResponse = walletActivityResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The wallet activity response was invalid.",
      );
    }

    const activities: ApiWalletActivity[] = parsedResponse.data;
    return activities.map(mapApiWalletActivity);
  },

  requestWithdrawal: async (
    email: string | undefined,
    amount: number,
  ): Promise<WithdrawalResult> => {
    const parsedRequest = withdrawSchema.safeParse({
      amount,
      email: email?.trim() || undefined,
    });
    if (!parsedRequest.success) {
      throw new Error(
        parsedRequest.error.issues[0]?.message ??
          "The withdrawal request was invalid.",
      );
    }

    const response = await apiRequest<unknown>(
      apiEndpoints.payments.withdraw,
      {
        method: "POST",
        body: {
          amount: parsedRequest.data.amount,
          ...(parsedRequest.data.email
            ? { destinationEmail: parsedRequest.data.email }
            : {}),
        },
      },
    );

    const parsedResponse = withdrawalResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The withdrawal response was invalid.",
      );
    }

    return parsedResponse.data;
  },

  resendWithdrawalLink: async (_email: string): Promise<boolean> => {
    return true;
  },

  getWithdrawalRequests: async (): Promise<WithdrawalRequestItem[]> => {
    const response = await apiRequest<unknown>(apiEndpoints.payments.withdraw, {
      method: "GET",
    });

    const parsedResponse =
      withdrawalRequestsResponseSchema.safeParse(response);
    if (!parsedResponse.success) {
      throw new Error(
        parsedResponse.error.issues[0]?.message ??
          "The withdrawal requests response was invalid.",
      );
    }

    return parsedResponse.data.map((request) => ({
      id: request.id,
      walletId: request.walletId,
      amount: request.amount,
      destinationEmail: request.destinationEmail,
      status: request.status,
      requestedAt: request.requestedAt,
      paidAt: request.paidAt,
      paidByAdminId: request.paidByAdminId,
    }));
  },
};
