import { api, getApiArray, getApiObject } from "./client";
import { Category, CategoryType } from "../types";

export async function fetchCategories() {
  const response = await api.get<Category[]>("/categories");
  return getApiArray<Category>(response.data, ["categories"]);
}

export async function createCategory(payload: { name: string; type: CategoryType }) {
  const response = await api.post<Category>("/categories", payload);
  return getApiObject<Category>(response.data, ["category"]);
}

export async function updateCategory(id: string, payload: { name: string; type: CategoryType }) {
  const response = await api.put<Category>(`/categories/${id}`, payload);
  return getApiObject<Category>(response.data, ["category"]);
}

export async function deleteCategory(id: string) {
  const response = await api.delete(`/categories/${id}`);
  return response.data;
}
