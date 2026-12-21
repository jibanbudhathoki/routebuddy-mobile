import { apiRequest } from "../../../shared/api/apiClient";
import { apiEndpoints } from "../../../constant/url";
import {
  WalletBalance,
  WalletActivity,
  WithdrawalResult,
  ApiWalletSummary,
  ApiWalletActivity,
  ApiWithdrawalRequestItem,
  WithdrawalRequestItem,
  mapApiWalletSummary,
  mapApiWalletActivity,
} from "../types/wallet.types";
import { withdrawalResponseSchema } from "../validations/withdrawalResponse.schema";
import { withdrawSchema } from "../validations/withdraw.schema";

export const walletService = {
  getBalance: async (): Promise<WalletBalance> => {
    const response = await apiRequest<
      | ApiWalletSummary
      | {
          success?: boolean;
          message?: string;
          data: ApiWalletSummary;
        }
    >(
      apiEndpoints.payments.walletSummary,
      {
        method: "GET",
      },
    );

    if (!("data" in response)) {
      return mapApiWalletSummary(response);
    }
    return mapApiWalletSummary(response.data);
  },

  getActivities: async (): Promise<WalletActivity[]> => {
    const response = await apiRequest<
      | ApiWalletActivity[]
      | {
          success?: boolean;
          message?: string;
          data: ApiWalletActivity[];
        }
    >(
      apiEndpoints.payments.walletActivity,
      {
        method: "GET",
      },
    );

    if (Array.isArray(response)) {
      return response.map(mapApiWalletActivity);
    }
    return response.data.map(mapApiWalletActivity);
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
    const response = await apiRequest<
      | ApiWithdrawalRequestItem[]
      | {
          success?: boolean;
          message?: string;
          data: ApiWithdrawalRequestItem[];
        }
    >(apiEndpoints.payments.withdraw, { method: "GET" });
    const requests = Array.isArray(response) ? response : response.data;

    return requests.map((request) => ({
      id: request.id,
      walletId: request.walletId,
      amount: Number(request.amount),
      destinationEmail: request.destinationEmail,
      status: request.status,
      requestedAt: request.requestedAt,
      paidAt: request.paidAt,
      paidByAdminId: request.paidByAdminId,
    }));
  },
};
