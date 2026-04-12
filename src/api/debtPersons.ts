import { api, getApiArray, getApiObject } from "./client";
import { DebtPerson } from "../types";

export async function fetchDebtPersons() {
  const response = await api.get<DebtPerson[]>("/debt-persons");
  return getApiArray<DebtPerson>(response.data, ["debtPersons", "persons", "people"]);
}

export async function createDebtPerson(payload: { name: string }) {
  const response = await api.post<DebtPerson>("/debt-persons", payload);
  return getApiObject<DebtPerson>(response.data, ["debtPerson", "person"]);
}

export async function updateDebtPerson(id: string, payload: { name: string }) {
  const response = await api.put<DebtPerson>(`/debt-persons/${id}`, payload);
  return getApiObject<DebtPerson>(response.data, ["debtPerson", "person"]);
}

export async function deleteDebtPerson(id: string) {
  const response = await api.delete(`/debt-persons/${id}`);
  return response.data;
}
