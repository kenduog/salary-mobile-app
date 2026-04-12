import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";

import { useTransactionStore } from "../store/useTransactionStore";

export function useTransactions(month: number, year: number) {
  const isFocused = useIsFocused();
  const data = useTransactionStore((state) => state.data);
  const loading = useTransactionStore((state) => state.loading);
  const error = useTransactionStore((state) => state.error);
  const fetchData = useTransactionStore((state) => state.fetchData);
  const createItem = useTransactionStore((state) => state.createItem);
  const updateItem = useTransactionStore((state) => state.updateItem);
  const removeItem = useTransactionStore((state) => state.removeItem);

  useEffect(() => {
    if (isFocused) {
      void fetchData(year, month);
    }
  }, [fetchData, isFocused, month, year]);

  return { data, loading, error, fetchData, createItem, updateItem, removeItem };
}
