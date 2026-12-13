import { Transaction } from "../types";
import { toISODate } from "./date";

export function transactionType(item: Transaction) {
  return item.categoryId?.type === "income" ? "income" : "expense";
}

export function categoryName(item: Transaction) {
  return item.categoryId?.name ?? "Danh mục đã xóa";
}

export function summarize(items: Transaction[]) {
  let income = 0;
  let expense = 0;

  for (const item of items) {
    if (transactionType(item) === "income") {
      income += item.amount;
    } else {
      expense += item.amount;
    }
  }

  return { income, expense, net: income - expense };
}

export function sortNewestFirst(items: Transaction[]) {
  return [...items].sort((a, b) => {
    const byDate = toISODate(b.date).localeCompare(toISODate(a.date));
    if (byDate !== 0) {
      return byDate;
    }
    return String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""));
  });
}

export interface DaySection {
  key: string;
  date: string;
  income: number;
  expense: number;
  data: Transaction[];
}

export function groupByDay(items: Transaction[]): DaySection[] {
  const map = new Map<string, DaySection>();

  for (const item of sortNewestFirst(items)) {
    const date = toISODate(item.date) || "unknown";
    let section = map.get(date);
    if (!section) {
      section = { key: date, date, income: 0, expense: 0, data: [] };
      map.set(date, section);
    }
    section.data.push(item);
    if (transactionType(item) === "income") {
      section.income += item.amount;
    } else {
      section.expense += item.amount;
    }
  }

  return Array.from(map.values());
}
