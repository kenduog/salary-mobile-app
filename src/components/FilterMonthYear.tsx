import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";

interface FilterMonthYearProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
}

export function FilterMonthYear({ month, year, onChange }: FilterMonthYearProps) {
  const shiftMonth = (step: number) => {
    const nextDate = new Date(year, month - 1 + step, 1);
    onChange(nextDate.getMonth() + 1, nextDate.getFullYear());
  };

  return (
    <AppCard style={styles.card}>
      <AppButton title="Truoc" variant="secondary" onPress={() => shiftMonth(-1)} />
      <View style={styles.labelWrap}>
        <Text style={styles.label}>Thang {month}</Text>
        <Text style={styles.year}>{year}</Text>
      </View>
      <AppButton title="Sau" variant="secondary" onPress={() => shiftMonth(1)} />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between"
  },
  labelWrap: {
    alignItems: "center",
    flex: 1,
    gap: 2
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800"
  },
  year: {
    color: colors.muted,
    fontSize: 14
  }
});
