import { create } from "zustand";

import { getApiErrorMessage, toAppError } from "../api/client";
import { adjustBalance, getDashboard } from "../api/dashboard";
import { BalanceAdjustResult, DashboardSummary } from "../types";
import { getTodayISODate, isSameMonthYear, MonthYear } from "../utils/date";

interface DashboardState {
  data: DashboardSummary | null;
  period: MonthYear | null;
  loading: boolean;
  error: string | null;
  fetch: (period: MonthYear) => Promise<void>;
  adjust: (target: number) => Promise<BalanceAdjustResult>;
}

let latestRequest = 0;

export const useDashboardStore = create<DashboardState>((set, get) => ({
  data: null,
  period: null,
  loading: false,
  error: null,
  fetch: async (period) => {
    const requestId = ++latestRequest;
    const current = get().period;
    const samePeriod = current ? isSameMonthYear(current, period) : false;

    set({ loading: true, error: null, period, data: samePeriod ? get().data : null });

    try {
      const data = await getDashboard(period.year, period.month);
      if (requestId === latestRequest) {
        set({ data, loading: false });
      }
    } catch (error) {
      if (requestId === latestRequest) {
        set({ loading: false, error: getApiErrorMessage(error, "Không thể tải tổng quan") });
      }
    }
  },
  adjust: async (target) => {
    try {
      // Gửi ngày theo giờ máy để tránh lệch sang ngày hôm trước do server dùng UTC.
      const result = await adjustBalance(target, getTodayISODate());
      const period = get().period;
      if (period) {
        void get().fetch(period);
      }
      return result;
    } catch (error) {
      throw toAppError(error, "Không thể cân bằng số dư");
    }
  }
}));
