import { create } from "zustand";

import { getDashboard } from "../api/dashboard";
import { getApiErrorMessage } from "../api/client";
import { DashboardSummary } from "../types";

interface DashboardState {
  data: DashboardSummary | null;
  month: number | null;
  year: number | null;
  loading: boolean;
  error: string | null;
  fetchData: (year: number, month: number) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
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
        error: getApiErrorMessage(error, "Khong the tai dashboard")
      });
    }
  }
}));
