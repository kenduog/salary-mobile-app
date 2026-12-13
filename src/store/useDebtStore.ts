import { create } from "zustand";

import { getApiErrorMessage, toAppError } from "../api/client";
import { createDebt, deleteDebt, fetchDebts, repayDebt, RepayDebtResult, updateDebt } from "../api/debts";
import { Debt, DebtRole } from "../types";
import { getTodayISODate } from "../utils/date";
import { useDebtPersonStore } from "./useDebtPersonStore";

export interface DebtPayload {
  personId: string;
  role: DebtRole;
  amount: number;
  note?: string;
  debtDate: string;
  /** Chỉ khi tạo mới: tự tạo khoản chi (cho vay) / khoản thu (đi vay). */
  recordTransaction?: boolean;
}

interface DebtState {
  data: Debt[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetch: () => Promise<void>;
  create: (payload: DebtPayload) => Promise<Debt>;
  update: (id: string, payload: DebtPayload) => Promise<Debt>;
  remove: (id: string, withTransactions?: boolean) => Promise<void>;
  repay: (id: string, amount: number) => Promise<RepayDebtResult>;
}

/** Server có thể trả personId chưa populate → gắn lại object người từ store để UI không crash. */
function hydratePerson(debt: Debt): Debt {
  const person = debt.personId as Debt["personId"] | string | null;
  if (person && typeof person === "object") {
    return debt;
  }
  const found = useDebtPersonStore.getState().data.find((entry) => entry._id === person);
  return found ? { ...debt, personId: found } : debt;
}

export const useDebtStore = create<DebtState>((set) => ({
  data: [],
  loaded: false,
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchDebts();
      set({ data: data.map(hydratePerson), loaded: true, loading: false });
    } catch (error) {
      set({ loading: false, error: getApiErrorMessage(error, "Không thể tải công nợ") });
    }
  },
  create: async (payload) => {
    try {
      const item = hydratePerson(await createDebt(payload));
      set((state) => ({ data: [item, ...state.data] }));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể tạo công nợ");
    }
  },
  update: async (id, payload) => {
    try {
      const item = hydratePerson(await updateDebt(id, payload));
      set((state) => ({ data: state.data.map((entry) => (entry._id === id ? item : entry)) }));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể cập nhật công nợ");
    }
  },
  remove: async (id, withTransactions = false) => {
    try {
      await deleteDebt(id, withTransactions);
      set((state) => ({ data: state.data.filter((entry) => entry._id !== id) }));
    } catch (error) {
      throw toAppError(error, "Không thể xóa công nợ");
    }
  },
  repay: async (id, amount) => {
    try {
      // Gửi ngày cục bộ: server mặc định dùng giờ UTC nên trả nợ trước 7h sáng sẽ bị ghi sang hôm trước.
      const result = await repayDebt(id, { amount, date: getTodayISODate() });
      const debt = hydratePerson(result.debt);
      set((state) => ({ data: state.data.map((entry) => (entry._id === id ? debt : entry)) }));
      return { ...result, debt };
    } catch (error) {
      throw toAppError(error, "Không thể ghi nhận trả nợ");
    }
  }
}));
