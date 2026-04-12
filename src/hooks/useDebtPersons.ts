import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";

import { useDebtPersonStore } from "../store/useDebtPersonStore";

export function useDebtPersons() {
  const isFocused = useIsFocused();
  const data = useDebtPersonStore((state) => state.data);
  const loading = useDebtPersonStore((state) => state.loading);
  const error = useDebtPersonStore((state) => state.error);
  const fetchData = useDebtPersonStore((state) => state.fetchData);
  const createItem = useDebtPersonStore((state) => state.createItem);
  const updateItem = useDebtPersonStore((state) => state.updateItem);
  const removeItem = useDebtPersonStore((state) => state.removeItem);

  useEffect(() => {
    if (isFocused) {
      void fetchData();
    }
  }, [fetchData, isFocused]);

  return { data, loading, error, fetchData, createItem, updateItem, removeItem };
}
