import { create } from "zustand";

import { adjustBalance, getDashboard } from "../api/dashboard";
import { getApiErrorMessage } from "../api/client";
import { BalanceAdjustResult, DashboardSummary } from "../types";

interface DashboardState {
  data: DashboardSummary | null;
  month: number | null;
  year: number | null;
  loading: boolean;
  error: string | null;
  fetchData: (year: number, month: number) => Promise<void>;
  adjust: (amount: number, date?: string) => Promise<BalanceAdjustResult>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  data: null,
  month: null,
  year: null,
  loading: false,
  error: null,
  fetchData: async (year, month) => {
    try {
      set({ loading: true, error: null, year, month });
      const data = await getDashboard(year, month);
      set({ data, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tải tổng quan")
      });
    }
  },
  adjust: async (amount, date) => {
    try {
      set({ loading: true, error: null });
      const result = await adjustBalance(amount, date);

      const { year, month } = get();
      if (year && month) {
        await get().fetchData(year, month);
      } else {
        set({ loading: false });
      }

      return result;
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể cân bằng số dư")
      });
      throw error;
    }
  }
}));
