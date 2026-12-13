import { create } from "zustand";

import { getApiErrorMessage, toAppError } from "../api/client";
import {
  createDebtPerson,
  deleteDebtPerson,
  fetchDebtPersons,
  updateDebtPerson
} from "../api/debtPersons";
import { DebtPerson } from "../types";

interface DebtPersonState {
  data: DebtPerson[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetch: () => Promise<void>;
  create: (payload: { name: string }) => Promise<DebtPerson>;
  update: (id: string, payload: { name: string }) => Promise<DebtPerson>;
  remove: (id: string) => Promise<void>;
}

export const useDebtPersonStore = create<DebtPersonState>((set) => ({
  data: [],
  loaded: false,
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchDebtPersons();
      set({ data, loaded: true, loading: false });
    } catch (error) {
      set({ loading: false, error: getApiErrorMessage(error, "Không thể tải danh sách người") });
    }
  },
  create: async (payload) => {
    try {
      const item = await createDebtPerson(payload);
      set((state) => ({ data: [item, ...state.data] }));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể thêm người");
    }
  },
  update: async (id, payload) => {
    try {
      const item = await updateDebtPerson(id, payload);
      set((state) => ({ data: state.data.map((entry) => (entry._id === id ? item : entry)) }));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể cập nhật người");
    }
  },
  remove: async (id) => {
    try {
      await deleteDebtPerson(id);
      set((state) => ({ data: state.data.filter((entry) => entry._id !== id) }));
    } catch (error) {
      throw toAppError(error, "Không thể xóa người");
    }
  }
}));
