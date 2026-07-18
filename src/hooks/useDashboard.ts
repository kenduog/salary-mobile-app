import { useEffect } from "react";
import { useIsFocused } from "@react-navigation/native";

import { useDashboardStore } from "../store/useDashboardStore";

export function useDashboard(month: number, year: number) {
  const isFocused = useIsFocused();
  const data = useDashboardStore((state) => state.data);
  const loading = useDashboardStore((state) => state.loading);
  const error = useDashboardStore((state) => state.error);
  const fetchData = useDashboardStore((state) => state.fetchData);
  const adjust = useDashboardStore((state) => state.adjust);

  useEffect(() => {
    if (isFocused) {
      void fetchData(year, month);
    }
  }, [fetchData, isFocused, month, year]);

  return { data, loading, error, fetchData, adjust };
}
