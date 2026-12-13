import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "../../theme";
import { dateToISO, formatDateLong, getTodayISODate, parseISODate, toISODate } from "../../utils/date";
import { hapticSelection } from "../../utils/haptics";
import { Sheet } from "./Sheet";
import { fieldStyles } from "./TextField";

interface DateFieldProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const WEEK_DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function shiftDays(iso: string, days: number) {
  const date = parseISODate(iso) ?? new Date();
  date.setDate(date.getDate() + days);
  return dateToISO(date);
}

export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const [open, setOpen] = useState(false);
  const selectedISO = toISODate(value) || getTodayISODate();
  const [visibleMonth, setVisibleMonth] = useState(() => parseISODate(selectedISO) ?? new Date());
  const today = getTodayISODate();
  const yesterday = shiftDays(today, -1);

  const days = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const count = new Date(year, month + 1, 0).getDate();
    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: count }, (_, index) => dateToISO(new Date(year, month, index + 1)))
    ];
  }, [visibleMonth]);

  const select = (iso: string) => {
    hapticSelection();
    onChange(iso);
    setOpen(false);
  };

  const openPicker = () => {
    setVisibleMonth(parseISODate(selectedISO) ?? new Date());
    setOpen(true);
  };

  const shiftMonth = (step: number) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));
  };

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={fieldStyles.label}>{label}</Text> : null}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Chọn ngày, hiện tại ${formatDateLong(selectedISO)}`}
          onPress={openPicker}
          style={({ pressed }) => [styles.trigger, error ? styles.triggerError : null, pressed && styles.pressed]}
        >
          <Ionicons name="calendar-outline" size={18} color={colors.primary} />
          <Text style={styles.triggerText}>{formatDateLong(selectedISO)}</Text>
        </Pressable>
        <QuickChip label="Hôm nay" active={selectedISO === today} onPress={() => select(today)} />
        <QuickChip label="Hôm qua" active={selectedISO === yesterday} onPress={() => select(yesterday)} />
      </View>
      {error ? <Text style={fieldStyles.error}>{error}</Text> : null}

      <Sheet visible={open} title="Chọn ngày" onClose={() => setOpen(false)}>
        <View style={styles.calendar}>
          <View style={styles.header}>
            <Pressable accessibilityRole="button" accessibilityLabel="Tháng trước" onPress={() => shiftMonth(-1)} style={styles.navButton}>
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </Pressable>
            <Text style={styles.monthText}>
              Tháng {visibleMonth.getMonth() + 1}, {visibleMonth.getFullYear()}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Tháng sau" onPress={() => shiftMonth(1)} style={styles.navButton}>
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {WEEK_DAYS.map((day) => (
              <Text key={day} style={styles.weekDay}>
                {day}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {days.map((iso, index) => {
              if (!iso) {
                return <View key={`empty-${index}`} style={styles.cell} />;
              }
              const selected = iso === selectedISO;
              const isToday = iso === today;
              return (
                <Pressable
                  key={iso}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => select(iso)}
                  style={styles.cell}
                >
                  <View style={[styles.day, isToday && styles.dayToday, selected && styles.daySelected]}>
                    <Text style={[styles.dayText, isToday && styles.dayTextToday, selected && styles.dayTextSelected]}>
                      {Number(iso.slice(8, 10))}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Sheet>
    </View>
  );
}

function QuickChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  trigger: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: 12
  },
  triggerError: {
    borderColor: colors.danger
  },
  pressed: {
    opacity: 0.7
  },
  triggerText: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: "600"
  },
  chip: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: 10
  },
  chipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "700"
  },
  chipTextActive: {
    color: colors.primaryPressed
  },
  calendar: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: spacing.sm,
    marginBottom: spacing.sm,
    padding: spacing.md
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  navButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  monthText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  weekRow: {
    flexDirection: "row"
  },
  weekDay: {
    color: colors.muted,
    flex: 1,
    fontSize: 12,
    fontWeight: "700",
    textAlign: "center"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  cell: {
    alignItems: "center",
    aspectRatio: 1,
    justifyContent: "center",
    width: `${100 / 7}%`
  },
  day: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 38,
    justifyContent: "center",
    width: 38
  },
  dayToday: {
    borderColor: colors.primary,
    borderWidth: 1.5
  },
  daySelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  dayText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600"
  },
  dayTextToday: {
    color: colors.primary,
    fontWeight: "800"
  },
  dayTextSelected: {
    color: colors.white
  }
});
