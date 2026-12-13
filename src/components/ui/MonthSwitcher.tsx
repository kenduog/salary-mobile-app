import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, hitSlop, radius } from "../../theme";
import { formatMonthYear, getCurrentMonthYear, isSameMonthYear, MonthYear, shiftMonth } from "../../utils/date";
import { hapticSelection } from "../../utils/haptics";

interface MonthSwitcherProps {
  value: MonthYear;
  onChange: (value: MonthYear) => void;
  /** Chỉ đổi năm (dùng cho thống kê theo năm). */
  yearOnly?: boolean;
}

export function MonthSwitcher({ value, onChange, yearOnly }: MonthSwitcherProps) {
  const current = getCurrentMonthYear();
  const isCurrent = yearOnly ? value.year === current.year : isSameMonthYear(value, current);

  const shift = (step: number) => {
    hapticSelection();
    onChange(yearOnly ? { ...value, year: value.year + step } : shiftMonth(value, step));
  };

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={yearOnly ? "Năm trước" : "Tháng trước"}
        hitSlop={hitSlop}
        onPress={() => shift(-1)}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
      >
        <Ionicons name="chevron-back" size={20} color={colors.text} />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityHint="Chạm để về thời gian hiện tại"
        disabled={isCurrent}
        onPress={() => {
          hapticSelection();
          onChange(yearOnly ? { ...value, year: current.year } : current);
        }}
        style={styles.center}
      >
        <Text style={styles.label}>{yearOnly ? `Năm ${value.year}` : formatMonthYear(value)}</Text>
        {!isCurrent ? <Text style={styles.reset}>Về {yearOnly ? "năm nay" : "tháng này"}</Text> : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={yearOnly ? "Năm sau" : "Tháng sau"}
        hitSlop={hitSlop}
        onPress={() => shift(1)}
        style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
      >
        <Ionicons name="chevron-forward" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: "row",
    minHeight: 50,
    paddingHorizontal: 6
  },
  arrow: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 38,
    justifyContent: "center",
    width: 38
  },
  pressed: {
    backgroundColor: colors.surfaceMuted
  },
  center: {
    alignItems: "center",
    flex: 1,
    gap: 1
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800"
  },
  reset: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700"
  }
});
