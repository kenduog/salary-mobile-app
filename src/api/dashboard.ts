import { api, getApiObject } from "./client";
import { DashboardSummary } from "../types";

export async function getDashboard(year: number, month: number) {
  const response = await api.get<DashboardSummary>("/dashboard", {
    params: { year, month }
  });

  return getApiObject<DashboardSummary>(response.data, ["summary", "dashboard"]);
}
