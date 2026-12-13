import { useEffect, useMemo, useState } from "react";

import { fetchTransactions } from "../api/transactions";
import { useTransactionStore } from "../store/useTransactionStore";
import { CategoryType, Transaction } from "../types";
import { getCurrentMonthYear, shiftMonth, toISODate } from "../utils/date";
import { transactionType } from "../utils/transactions";

const HISTORY_MONTHS = 3;
const CACHE_TTL = 5 * 60 * 1000;
let cache: { loadedAt: number; items: Transaction[] } | null = null;
let inflight: Promise<Transaction[]> | null = null;

/** Tải giao dịch 3 tháng gần nhất (có cache 5 phút) để học thói quen nhập. */
function loadHistory() {
  if (cache && Date.now() - cache.loadedAt < CACHE_TTL) {
    return Promise.resolve(cache.items);
  }
  if (!inflight) {
    const now = getCurrentMonthYear();
    const periods = Array.from({ length: HISTORY_MONTHS }, (_, index) => shiftMonth(now, -index));
    inflight = Promise.all(periods.map((period) => fetchTransactions(period.year, period.month).catch(() => [])))
      .then((results) => {
        const items = results.flat();
        cache = { loadedAt: Date.now(), items };
        return items;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export interface Suggestions {
  /** id danh mục hay dùng nhất theo loại, đã sắp xếp. */
  topCategories: Record<CategoryType, string[]>;
  /** Các số tiền hay nhập theo từng danh mục. */
  amountsFor: (categoryId: string, type: CategoryType) => number[];
}

const TOP_CATEGORY_COUNT = 6;
const TOP_AMOUNT_COUNT = 4;

function rankAmounts(items: Transaction[]) {
  const stats = new Map<number, { count: number; last: string }>();
  for (const item of items) {
    const current = stats.get(item.amount) ?? { count: 0, last: "" };
    const date = toISODate(item.date);
    stats.set(item.amount, { count: current.count + 1, last: date > current.last ? date : current.last });
  }
  return [...stats.entries()]
    .sort((a, b) => b[1].count - a[1].count || b[1].last.localeCompare(a[1].last))
    .slice(0, TOP_AMOUNT_COUNT)
    .map(([amount]) => amount);
}

/**
 * Gợi ý dựa trên lịch sử: danh mục dùng nhiều + gần đây lên đầu,
 * và số tiền hay nhập cho từng danh mục (vd. "Tiền ăn" → 35k, 50k).
 */
export function useSuggestions(): Suggestions {
  const [history, setHistory] = useState<Transaction[]>(cache?.items ?? []);
  const byId = useTransactionStore((state) => state.byId);

  useEffect(() => {
    let active = true;
    void loadHistory().then((items) => {
      if (active) {
        setHistory(items);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return useMemo(() => {
    // Gộp lịch sử + những gì vừa thêm/sửa trong phiên (byId), loại trùng theo _id.
    const merged = new Map<string, Transaction>();
    for (const item of history) {
      merged.set(item._id, item);
    }
    for (const item of Object.values(byId)) {
      merged.set(item._id, item);
    }
    const items = [...merged.values()].filter((item) => item.categoryId?._id);

    const today = Date.now();
    const scores = new Map<string, { type: CategoryType; score: number }>();
    for (const item of items) {
      const id = item.categoryId._id;
      const ageDays = Math.max(0, (today - new Date(toISODate(item.date)).getTime()) / 86_400_000);
      // Mỗi lần dùng = 1 điểm, càng gần đây càng nặng ký.
      const weight = 1 + Math.max(0, 1 - ageDays / 30);
      const current = scores.get(id) ?? { type: transactionType(item), score: 0 };
      current.score += weight;
      scores.set(id, current);
    }

    const top = (type: CategoryType) =>
      [...scores.entries()]
        .filter(([, value]) => value.type === type)
        .sort((a, b) => b[1].score - a[1].score)
        .slice(0, TOP_CATEGORY_COUNT)
        .map(([id]) => id);

    const byCategory = new Map<string, Transaction[]>();
    const byType: Record<CategoryType, Transaction[]> = { income: [], expense: [] };
    for (const item of items) {
      const list = byCategory.get(item.categoryId._id) ?? [];
      list.push(item);
      byCategory.set(item.categoryId._id, list);
      byType[transactionType(item)].push(item);
    }

    return {
      topCategories: { income: top("income"), expense: top("expense") },
      amountsFor: (categoryId, type) => {
        const own = categoryId ? rankAmounts(byCategory.get(categoryId) ?? []) : [];
        return own.length ? own : rankAmounts(byType[type]);
      }
    };
  }, [byId, history]);
}

/** Gọi sau khi tạo giao dịch để lần mở form sau gợi ý được cập nhật ngay. */
export function invalidateSuggestions() {
  cache = null;
}
