import { create } from "zustand";

import { getApiErrorMessage, toAppError } from "../api/client";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction
} from "../api/transactions";
import { Transaction } from "../types";
import { isSameMonthYear, MonthYear, monthYearOf } from "../utils/date";

export interface TransactionPayload {
  date: string;
  categoryId: string;
  amount: number;
  note?: string;
}

interface TransactionState {
  /** Giao dịch của tháng đang xem (period). */
  items: Transaction[];
  period: MonthYear | null;
  /** Cache mọi giao dịch đã tải – dùng cho màn chi tiết/sửa để không phụ thuộc tháng đang xem. */
  byId: Record<string, Transaction>;
  loading: boolean;
  error: string | null;
  fetch: (period: MonthYear) => Promise<void>;
  create: (payload: TransactionPayload) => Promise<Transaction>;
  update: (id: string, payload: TransactionPayload) => Promise<Transaction>;
  remove: (id: string) => Promise<void>;
  /** Ghi đè vào cache (vd. giao dịch tạo ra khi trả nợ/cân bằng số dư). */
  upsertLocal: (item: Transaction) => void;
}

let latestRequest = 0;

function belongsTo(item: Transaction, period: MonthYear | null) {
  const itemPeriod = monthYearOf(item.date);
  return Boolean(period && itemPeriod && isSameMonthYear(itemPeriod, period));
}

function withItem(state: TransactionState, item: Transaction) {
  const others = state.items.filter((entry) => entry._id !== item._id);
  return {
    byId: { ...state.byId, [item._id]: item },
    items: belongsTo(item, state.period) ? [item, ...others] : others
  };
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  items: [],
  period: null,
  byId: {},
  loading: false,
  error: null,
  fetch: async (period) => {
    const requestId = ++latestRequest;
    const current = get().period;
    const samePeriod = current ? isSameMonthYear(current, period) : false;

    // Giữ dữ liệu cũ khi tải lại cùng tháng để tránh nháy màn hình.
    set({
      loading: true,
      error: null,
      period,
      items: samePeriod ? get().items : []
    });

    try {
      const items = await fetchTransactions(period.year, period.month);
      if (requestId !== latestRequest) {
        return; // Đã có request mới hơn (người dùng đổi tháng nhanh) → bỏ kết quả cũ.
      }
      const byId = { ...get().byId };
      for (const item of items) {
        byId[item._id] = item;
      }
      set({ items, byId, loading: false });
    } catch (error) {
      if (requestId === latestRequest) {
        set({ loading: false, error: getApiErrorMessage(error, "Không thể tải giao dịch") });
      }
    }
  },
  create: async (payload) => {
    try {
      const item = await createTransaction(payload);
      set((state) => withItem(state, item));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể tạo giao dịch");
    }
  },
  update: async (id, payload) => {
    try {
      const item = await updateTransaction(id, payload);
      set((state) => withItem(state, item));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể cập nhật giao dịch");
    }
  },
  remove: async (id) => {
    try {
      await deleteTransaction(id);
      set((state) => {
        const byId = { ...state.byId };
        delete byId[id];
        return { byId, items: state.items.filter((entry) => entry._id !== id) };
      });
    } catch (error) {
      throw toAppError(error, "Không thể xóa giao dịch");
    }
  },
  upsertLocal: (item) => set((state) => withItem(state, item))
}));
