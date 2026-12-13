import { create } from "zustand";

import { getApiErrorMessage, toAppError } from "../api/client";
import * as fundApi from "../api/funds";
import { Fund, FundPayload } from "../types";
import { getTodayISODate } from "../utils/date";

interface FundState {
  data: Fund[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetch: () => Promise<void>;
  create: (payload: FundPayload) => Promise<Fund>;
  update: (id: string, payload: FundPayload) => Promise<Fund>;
  remove: (id: string) => Promise<void>;
  /** amount dương = nạp, âm = rút. */
  addEntry: (id: string, amount: number, note?: string, date?: string) => Promise<Fund>;
  removeEntry: (id: string, entryId: string) => Promise<Fund>;
  allocate: (items: { fundId: string; amount: number }[], note?: string) => Promise<void>;
}

function replace(list: Fund[], fund: Fund) {
  return list.map((entry) => (entry._id === fund._id ? fund : entry));
}

export const useFundStore = create<FundState>((set) => ({
  data: [],
  loaded: false,
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fundApi.fetchFunds();
      set({ data, loaded: true, loading: false });
    } catch (error) {
      set({ loading: false, error: getApiErrorMessage(error, "Không thể tải quỹ tiết kiệm") });
    }
  },
  create: async (payload) => {
    try {
      const fund = await fundApi.createFund(payload);
      set((state) => ({ data: [...state.data, fund] }));
      return fund;
    } catch (error) {
      throw toAppError(error, "Không thể tạo quỹ");
    }
  },
  update: async (id, payload) => {
    try {
      const fund = await fundApi.updateFund(id, payload);
      set((state) => ({ data: replace(state.data, fund) }));
      return fund;
    } catch (error) {
      throw toAppError(error, "Không thể cập nhật quỹ");
    }
  },
  remove: async (id) => {
    try {
      await fundApi.deleteFund(id);
      set((state) => ({ data: state.data.filter((entry) => entry._id !== id) }));
    } catch (error) {
      throw toAppError(error, "Không thể xóa quỹ");
    }
  },
  addEntry: async (id, amount, note, date) => {
    try {
      const fund = await fundApi.addFundEntry(id, { amount, note, date: date ?? getTodayISODate() });
      set((state) => ({ data: replace(state.data, fund) }));
      return fund;
    } catch (error) {
      throw toAppError(error, amount > 0 ? "Không thể nạp quỹ" : "Không thể rút quỹ");
    }
  },
  removeEntry: async (id, entryId) => {
    try {
      const fund = await fundApi.deleteFundEntry(id, entryId);
      set((state) => ({ data: replace(state.data, fund) }));
      return fund;
    } catch (error) {
      throw toAppError(error, "Không thể xóa lịch sử");
    }
  },
  allocate: async (items, note) => {
    try {
      const data = await fundApi.addFundEntriesBatch({ items, note, date: getTodayISODate() });
      set({ data, loaded: true });
    } catch (error) {
      throw toAppError(error, "Không thể chia tiền vào quỹ");
    }
  }
}));
