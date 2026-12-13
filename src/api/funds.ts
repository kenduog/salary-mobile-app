import { api, getApiArray, getApiObject } from "./client";
import { Fund, FundPayload } from "../types";

export async function fetchFunds() {
  const response = await api.get("/funds");
  return getApiArray<Fund>(response.data, ["funds"]);
}

export async function createFund(payload: FundPayload) {
  const response = await api.post("/funds", payload);
  return getApiObject<Fund>(response.data, ["fund"]);
}

export async function updateFund(id: string, payload: FundPayload) {
  const response = await api.put(`/funds/${id}`, payload);
  return getApiObject<Fund>(response.data, ["fund"]);
}

export async function deleteFund(id: string) {
  await api.delete(`/funds/${id}`);
}

export async function addFundEntry(id: string, payload: { amount: number; date: string; note?: string }) {
  const response = await api.post(`/funds/${id}/entries`, payload);
  return getApiObject<Fund>(response.data, ["fund"]);
}

export async function deleteFundEntry(id: string, entryId: string) {
  const response = await api.delete(`/funds/${id}/entries/${entryId}`);
  return getApiObject<Fund>(response.data, ["fund"]);
}

export async function addFundEntriesBatch(payload: {
  date: string;
  note?: string;
  items: { fundId: string; amount: number }[];
}) {
  const response = await api.post("/funds/entries/batch", payload);
  return getApiArray<Fund>(response.data, ["funds"]);
}
