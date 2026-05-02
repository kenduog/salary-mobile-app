import { create } from "zustand";

import { getApiErrorMessage } from "../api/client";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction
} from "../api/transactions";
import { Transaction } from "../types";

interface TransactionPayload {
  date: string;
  categoryId: string;
  amount: number;
  note?: string;
}

interface TransactionState {
  data: Transaction[];
  month: number | null;
  year: number | null;
  loading: boolean;
  error: string | null;
  fetchData: (year: number, month: number) => Promise<void>;
  createItem: (payload: TransactionPayload) => Promise<void>;
  updateItem: (id: string, payload: TransactionPayload) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  data: [],
  month: null,
  year: null,
  loading: false,
  error: null,
  fetchData: async (year, month) => {
    try {
      set({ loading: true, error: null, year, month });
      const data = await fetchTransactions(year, month);
      set({ data, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tải giao dịch")
      });
    }
  },
  createItem: async (payload) => {
    try {
      set({ loading: true, error: null });
      const item = await createTransaction(payload);
      set((state) => ({ data: [item, ...state.data], loading: false }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tạo giao dịch")
      });
      throw error;
    }
  },
  updateItem: async (id, payload) => {
    try {
      set({ loading: true, error: null });
      const item = await updateTransaction(id, payload);
      set((state) => ({
        data: state.data.map((entry) => (entry._id === id ? item : entry)),
        loading: false
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể cập nhật giao dịch")
      });
      throw error;
    }
  },
  removeItem: async (id) => {
    try {
      set({ loading: true, error: null });
      await deleteTransaction(id);
      const { year, month } = get();
      set((state) => ({
        data: state.data.filter((entry) => entry._id !== id),
        loading: false,
        year,
        month
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể xóa giao dịch")
      });
      throw error;
    }
  }
}));
