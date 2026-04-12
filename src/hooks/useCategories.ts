import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";

import { useCategoryStore } from "../store/useCategoryStore";

export function useCategories() {
  const isFocused = useIsFocused();
  const data = useCategoryStore((state) => state.data);
  const loading = useCategoryStore((state) => state.loading);
  const error = useCategoryStore((state) => state.error);
  const fetchData = useCategoryStore((state) => state.fetchData);
  const createItem = useCategoryStore((state) => state.createItem);
  const updateItem = useCategoryStore((state) => state.updateItem);
  const removeItem = useCategoryStore((state) => state.removeItem);

  useEffect(() => {
    if (isFocused) {
      void fetchData();
    }
  }, [fetchData, isFocused]);

  return { data, loading, error, fetchData, createItem, updateItem, removeItem };
}
