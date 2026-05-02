import { create } from "zustand";

import { getApiErrorMessage } from "../api/client";
import { createDebt, deleteDebt, fetchDebts, updateDebt } from "../api/debts";
import { Debt, DebtRole } from "../types";

interface DebtPayload {
  personId: string;
  role: DebtRole;
  amount: number;
  note?: string;
  debtDate: string;
}

interface DebtState {
  data: Debt[];
  loading: boolean;
  error: string | null;
  fetchData: () => Promise<void>;
  createItem: (payload: DebtPayload) => Promise<void>;
  updateItem: (id: string, payload: DebtPayload) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
}

export const useDebtStore = create<DebtState>((set) => ({
  data: [],
  loading: false,
  error: null,
  fetchData: async () => {
    try {
      set({ loading: true, error: null });
      const data = await fetchDebts();
      set({ data, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tải công nợ")
      });
    }
  },
  createItem: async (payload) => {
    try {
      set({ loading: true, error: null });
      const item = await createDebt(payload);
      set((state) => ({ data: [item, ...state.data], loading: false }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tạo công nợ")
      });
      throw error;
    }
  },
  updateItem: async (id, payload) => {
    try {
      set({ loading: true, error: null });
      const item = await updateDebt(id, payload);
      set((state) => ({
        data: state.data.map((entry) => (entry._id === id ? item : entry)),
        loading: false
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể cập nhật công nợ")
      });
      throw error;
    }
  },
  removeItem: async (id) => {
    try {
      set({ loading: true, error: null });
      await deleteDebt(id);
      set((state) => ({
        data: state.data.filter((entry) => entry._id !== id),
        loading: false
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể xóa công nợ")
      });
      throw error;
    }
  }
}));
