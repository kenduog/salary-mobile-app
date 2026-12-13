import { useCallback, useMemo, useState } from "react";

import { fetchTransactions } from "../api/transactions";
import { useFundStore } from "../store/useFundStore";
import { useTransactionStore } from "../store/useTransactionStore";
import { Fund, Transaction } from "../types";
import { getCurrentMonthYear, getDaysInMonth, isSameMonthYear, monthYearOf } from "../utils/date";
import { transactionType } from "../utils/transactions";
import { useFocusFetch } from "./useFocusFetch";

export interface BudgetStatus {
  fund: Fund;
  limit: number;
  spent: number;
  remaining: number;
  /** 0..n – có thể > 1 khi vượt ngân sách. */
  ratio: number;
  daysLeft: number;
  /** Mỗi ngày còn lại được tiêu khoảng bao nhiêu để không vượt. */
  perDay: number;
}

export function isBudget(fund: Fund) {
  return fund.kind === "budget";
}

/**
 * Ngân sách tháng: tự cộng các khoản CHI trong tháng hiện tại thuộc danh mục của ngân sách.
 * Không cần nhập tay – thêm giao dịch "Tiền ăn" là ngân sách "Tiền ăn" tự trừ.
 */
export function useBudgets() {
  const funds = useFundStore((state) => state.data);
  const fundsLoaded = useFundStore((state) => state.loaded);
  const fetchFunds = useFundStore((state) => state.fetch);
  const byId = useTransactionStore((state) => state.byId);
  const [monthItems, setMonthItems] = useState<Transaction[]>([]);

  const load = useFocusFetch(async () => {
    const { year, month } = getCurrentMonthYear();
    const [items] = await Promise.all([
      fetchTransactions(year, month).catch(() => null),
      fundsLoaded ? Promise.resolve() : fetchFunds()
    ]);
    if (items) {
      setMonthItems(items);
    }
  }, [fundsLoaded, fetchFunds]);

  const statuses = useMemo<BudgetStatus[]>(() => {
    const now = getCurrentMonthYear();
    // Gộp giao dịch vừa thêm/sửa trong phiên (byId) để số liệu cập nhật ngay.
    const merged = new Map(monthItems.map((item) => [item._id, item]));
    for (const item of Object.values(byId)) {
      const period = monthYearOf(item.date);
      if (period && isSameMonthYear(period, now)) {
        merged.set(item._id, item);
      } else {
        merged.delete(item._id);
      }
    }
    const expenses = [...merged.values()].filter((item) => item.categoryId?._id && transactionType(item) === "expense");
    const today = new Date().getDate();
    const daysLeft = getDaysInMonth(now.year, now.month) - today + 1;

    return funds.filter(isBudget).map((fund) => {
      const ids = new Set(fund.categoryIds ?? []);
      const spent = expenses.filter((item) => ids.has(item.categoryId._id)).reduce((sum, item) => sum + item.amount, 0);
      const limit = fund.targetAmount;
      const remaining = limit - spent;
      return {
        fund,
        limit,
        spent,
        remaining,
        ratio: limit > 0 ? spent / limit : 0,
        daysLeft,
        perDay: remaining > 0 ? Math.floor(remaining / daysLeft / 1000) * 1000 : 0
      };
    });
  }, [byId, funds, monthItems]);

  const forCategory = useCallback(
    (categoryId: string) => statuses.find((status) => status.fund.categoryIds?.includes(categoryId)),
    [statuses]
  );

  return { statuses, forCategory, reload: load };
}
