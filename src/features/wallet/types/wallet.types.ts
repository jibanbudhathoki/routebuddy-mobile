export interface WalletBalance {
  currency: string;
  totalBalance: number;
  withdrawableBalance: number;
  escrowBalance: number;
}

export type ActivityType = "earnings" | "withdrawal";
export type ActivityStatus = "completed" | "pending";

export interface WalletActivity {
  id: string;
  title: string;
  date: string;
  category: string;
  amount: number;
  isPositive: boolean;
  status: ActivityStatus;
  type: ActivityType;
  destination?: string;
}

export interface ApiWalletSummary {
  currency: string;
  totalBalance: number | string;
  withdrawable: number | string;
  pendingEscrow: number | string;
}

export interface ApiWalletActivity {
  id: string;
  walletId: string;
  orderId: string | null;
  type: string;
  reason: string;
  amount: number | string;
  createdAt: string;
}

export interface ApiWithdrawalRequestItem {
  id: string;
  walletId: string;
  amount: number | string;
  destinationEmail: string;
  status: string;
  requestedAt: string;
  paidAt: string | null;
  paidByAdminId: string | null;
}

export interface WithdrawalRequestItem {
  id: string;
  walletId: string;
  amount: number;
  destinationEmail: string;
  status: string;
  requestedAt: string;
  paidAt: string | null;
  paidByAdminId: string | null;
}

export interface ApiWithdrawalRequest {
  amount: number;
  destinationEmail: string;
}

export interface ApiWithdrawalResponse {
  success: true;
  message: string;
  data: {
    id: string;
    walletId: string;
    amount: string;
    destinationEmail: string;
    status: string;
    requestedAt: string;
    paidAt: string | null;
    paidByAdminId: string | null;
  };
}

export interface WithdrawInput {
  email: string;
  amount: number;
}

export interface WithdrawalResult {
  message: string;
  withdrawalId: string;
  walletId: string;
  amount: number;
  destinationEmail: string;
  status: string;
  requestedAt: string;
  paidAt: string | null;
  paidByAdminId: string | null;
}

export function mapApiWalletSummary(data: ApiWalletSummary): WalletBalance {
  return {
    currency: data.currency.toUpperCase(),
    totalBalance: Number(Number(data.totalBalance).toFixed(2)),
    withdrawableBalance: Number(Number(data.withdrawable).toFixed(2)),
    escrowBalance: Number(Number(data.pendingEscrow).toFixed(2)),
  };
}

export function mapApiWalletActivity(item: ApiWalletActivity): WalletActivity {
  const isPositive = item.type === "credit";
  const isWithdrawal = item.type === "debit" || item.reason === "withdrawal";

  let title = "Transaction";
  if (item.reason === "delivery_payout") {
    title = item.orderId
      ? `Delivery Payout (#${String(item.orderId).slice(-6)})`
      : "Delivery Payout";
  } else if (item.reason === "withdrawal") {
    title = "Withdrawal Request";
  } else if (item.reason === "reversal") {
    title = "Withdrawal Reversal";
  } else if (isWithdrawal) {
    title = "Withdrawal";
  } else {
    title = "Earnings";
  }

  let dateFormatted = "Recent";
  const dateField = item.createdAt;
  if (dateField) {
    try {
      dateFormatted = new Date(dateField).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      dateFormatted = "Recent";
    }
  }

  const amount = Math.abs(Number(item.amount));

  return {
    id: item.id,
    title,
    date: dateFormatted,
    category: isWithdrawal ? "Withdrawal" : "Earnings",
    amount,
    isPositive,
    status: "completed",
    type: isWithdrawal ? "withdrawal" : "earnings",
  };
}
