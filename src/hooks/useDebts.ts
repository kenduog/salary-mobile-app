import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";

import { useDebtStore } from "../store/useDebtStore";

export function useDebts() {
  const isFocused = useIsFocused();
  const data = useDebtStore((state) => state.data);
  const loading = useDebtStore((state) => state.loading);
  const error = useDebtStore((state) => state.error);
  const fetchData = useDebtStore((state) => state.fetchData);
  const createItem = useDebtStore((state) => state.createItem);
  const updateItem = useDebtStore((state) => state.updateItem);
  const removeItem = useDebtStore((state) => state.removeItem);
  const repayItem = useDebtStore((state) => state.repayItem);

  useEffect(() => {
    if (isFocused) {
      void fetchData();
    }
  }, [fetchData, isFocused]);

  return { data, loading, error, fetchData, createItem, updateItem, removeItem, repayItem };
}
