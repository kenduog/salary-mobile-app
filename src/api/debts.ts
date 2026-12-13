import { api, getApiArray, getApiObject } from "./client";
import { Debt, DebtRole, Transaction } from "../types";

export async function fetchDebts() {
  const response = await api.get<Debt[]>("/debts");
  return getApiArray<Debt>(response.data, ["debts"]);
}

export async function createDebt(payload: {
  personId: string;
  role: DebtRole;
  amount: number;
  note?: string;
  debtDate: string;
  recordTransaction?: boolean;
}) {
  const response = await api.post<Debt>("/debts", payload);
  return getApiObject<Debt>(response.data, ["debt"]);
}

export async function updateDebt(
  id: string,
  payload: {
    personId: string;
    role: DebtRole;
    amount: number;
    note?: string;
    debtDate: string;
  }
) {
  const response = await api.put<Debt>(`/debts/${id}`, payload);
  return getApiObject<Debt>(response.data, ["debt"]);
}

/** withTransactions = true → xóa luôn các khoản thu chi tự tạo từ khoản nợ. */
export async function deleteDebt(id: string, withTransactions = false) {
  const response = await api.delete(`/debts/${id}`, { params: withTransactions ? { withTransactions: "true" } : undefined });
  return response.data;
}

export interface RepayDebtResult {
  debt: Debt;
  transaction: Transaction;
}

export async function repayDebt(
  id: string,
  payload: { amount: number; date?: string }
) {
  const response = await api.post<RepayDebtResult>(`/debts/${id}/repay`, payload);
  return getApiObject<RepayDebtResult>(response.data, ["result"]);
}
