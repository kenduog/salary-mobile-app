import { api, getApiObject } from "./client";
import { BalanceAdjustResult, DashboardSummary } from "../types";

export async function getDashboard(year: number, month: number) {
  const response = await api.get<DashboardSummary>("/dashboard", {
    params: { year, month }
  });

  return getApiObject<DashboardSummary>(response.data, ["summary", "dashboard"]);
}

export async function adjustBalance(amount: number, date?: string) {
  const response = await api.post<BalanceAdjustResult>("/dashboard/balance", {
    amount,
    date
  });

  return getApiObject<BalanceAdjustResult>(response.data, ["result"]);
}
