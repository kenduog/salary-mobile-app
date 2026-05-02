import { create } from "zustand";

import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory
} from "../api/categories";
import { getApiErrorMessage } from "../api/client";
import { Category, CategoryType } from "../types";

interface CategoryState {
  data: Category[];
  loading: boolean;
  error: string | null;
  fetchData: () => Promise<void>;
  createItem: (payload: { name: string; type: CategoryType }) => Promise<Category>;
  updateItem: (id: string, payload: { name: string; type: CategoryType }) => Promise<Category>;
  removeItem: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set) => ({
  data: [],
  loading: false,
  error: null,
  fetchData: async () => {
    try {
      set({ loading: true, error: null });
      const data = await fetchCategories();
      set({ data, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tải danh mục")
      });
    }
  },
  createItem: async (payload) => {
    try {
      set({ loading: true, error: null });
      const item = await createCategory(payload);
      set((state) => ({ data: [item, ...state.data], loading: false }));
      return item;
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể tạo danh mục")
      });
      throw error;
    }
  },
  updateItem: async (id, payload) => {
    try {
      set({ loading: true, error: null });
      const item = await updateCategory(id, payload);
      set((state) => ({
        data: state.data.map((entry) => (entry._id === id ? item : entry)),
        loading: false
      }));
      return item;
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể cập nhật danh mục")
      });
      throw error;
    }
  },
  removeItem: async (id) => {
    try {
      set({ loading: true, error: null });
      await deleteCategory(id);
      set((state) => ({
        data: state.data.filter((entry) => entry._id !== id),
        loading: false
      }));
    } catch (error) {
      set({
        loading: false,
        error: getApiErrorMessage(error, "Không thể xóa danh mục")
      });
      throw error;
    }
  }
}));
