export interface CreatePaymentIntentRequest {
  amount: number;
  currency?: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentIntentResponse {
  transactionUid: string;
  clientSecret: string;
}

export interface PaymentHistoryItem {
  uid: string;
  amount: number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  paymentGateway: string;
  gatewayReference: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  user: {
    uid: string;
    displayName: string;
    photoUrl: string | null;
  };
}

export interface CheckoutRequest {
  requestSlug: string;
  paymentMethodId?: string;
}

export interface CheckoutResponse {
  success?: boolean;
  message?: string;
  data: {
    clientSecret: string | null;
    captureBefore?: string | null;
    paymentRequired?: boolean;
    paymentStatus?: string;
  };
}

export interface CheckoutSyncResponse {
  success?: boolean;
  message?: string;
  data: {
    requestStatus: string;
    paymentStatus: string;
    paymentRequired: boolean;
    captureBefore?: string | null;
  };
}

export interface ConfirmDeliveryResponse {
  success: true;
  message: string;
  data: {
    success: true;
    payoutAmount: number;
    paymentRequired?: boolean;
  };
}

export type PaymentDetail = PaymentHistoryItem;
