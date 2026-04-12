import { api, getApiArray, getApiObject } from "./client";
import { Transaction } from "../types";

export async function fetchTransactions(year: number, month: number) {
  const response = await api.get<Transaction[]>("/transactions", {
    params: { year, month }
  });

  return getApiArray<Transaction>(response.data, ["transactions"]);
}

export async function createTransaction(payload: {
  date: string;
  categoryId: string;
  amount: number;
  note?: string;
}) {
  const response = await api.post<Transaction>("/transactions", payload);
  return getApiObject<Transaction>(response.data, ["transaction"]);
}

export async function updateTransaction(
  id: string,
  payload: {
    date: string;
    categoryId: string;
    amount: number;
    note?: string;
  }
) {
  const response = await api.put<Transaction>(`/transactions/${id}`, payload);
  return getApiObject<Transaction>(response.data, ["transaction"]);
}

export async function deleteTransaction(id: string) {
  const response = await api.delete(`/transactions/${id}`);
  return response.data;
}
