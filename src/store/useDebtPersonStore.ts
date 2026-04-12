import { create } from "zustand";

import { getApiErrorMessage } from "../api/client";
import {
  createDebtPerson,
  deleteDebtPerson,
  fetchDebtPersons,
  updateDebtPerson
} from "../api/debtPersons";
import { DebtPerson } from "../types";

interface DebtPersonState {
  data: DebtPerson[];
  loading: boolean;
  error: string | null;
  fetchData: () => Promise<void>;
  createItem: (payload: { name: string }) => Promise<void>;
  updateItem: (id: string, payload: { name: string }) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
}

export const useDebtPersonStore = create<DebtPersonState>((set) => ({
  data: [],
  loading: false,
  error: null,
  fetchData: async () => {
    try {
      set({ loading: true, error: null });
      const data = await fetchDebtPersons();
      set({ data, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Khong the tai nguoi cong no")
      });
    }
  },
  createItem: async (payload) => {
    try {
      set({ loading: true, error: null });
      const item = await createDebtPerson(payload);
      set((state) => ({ data: [item, ...state.data], loading: false }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Khong the tao nguoi cong no")
      });
      throw error;
    }
  },
  updateItem: async (id, payload) => {
    try {
      set({ loading: true, error: null });
      const item = await updateDebtPerson(id, payload);
      set((state) => ({
        data: state.data.map((entry) => (entry._id === id ? item : entry)),
        loading: false
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Khong the cap nhat nguoi cong no")
      });
      throw error;
    }
  },
  removeItem: async (id) => {
    try {
      set({ loading: true, error: null });
      await deleteDebtPerson(id);
      set((state) => ({
        data: state.data.filter((entry) => entry._id !== id),
        loading: false
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Khong the xoa nguoi cong no")
      });
      throw error;
    }
  }
}));
