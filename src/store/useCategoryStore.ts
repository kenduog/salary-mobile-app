import { create } from "zustand";

import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory
} from "../api/categories";
import { getApiErrorMessage, toAppError } from "../api/client";
import { Category, CategoryType } from "../types";

type CategoryPayload = { name: string; type: CategoryType };

interface CategoryState {
  data: Category[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetch: () => Promise<void>;
  create: (payload: CategoryPayload) => Promise<Category>;
  update: (id: string, payload: CategoryPayload) => Promise<Category>;
  remove: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set) => ({
  data: [],
  loaded: false,
  loading: false,
  error: null,
  fetch: async () => {
    set({ loading: true, error: null });
    try {
      const data = await fetchCategories();
      set({ data, loaded: true, loading: false });
    } catch (error) {
      set({ loading: false, error: getApiErrorMessage(error, "Không thể tải danh mục") });
    }
  },
  create: async (payload) => {
    try {
      const item = await createCategory(payload);
      set((state) => ({ data: [item, ...state.data] }));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể tạo danh mục");
    }
  },
  update: async (id, payload) => {
    try {
      const item = await updateCategory(id, payload);
      set((state) => ({ data: state.data.map((entry) => (entry._id === id ? item : entry)) }));
      return item;
    } catch (error) {
      throw toAppError(error, "Không thể cập nhật danh mục");
    }
  },
  remove: async (id) => {
    try {
      await deleteCategory(id);
      set((state) => ({ data: state.data.filter((entry) => entry._id !== id) }));
    } catch (error) {
      throw toAppError(error, "Không thể xóa danh mục");
    }
  }
}));
