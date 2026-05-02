import { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../constants/colors";
import { formatDateVN, getTodayISODate, toISODate } from "../utils/date";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";

interface DatePickerFieldProps {
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

const weekDays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function toDate(value: string) {
  const isoDate = toISODate(value) || getTodayISODate();
  return new Date(`${isoDate}T00:00:00`);
}

function toISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DatePickerField({ label, value, error, onChange }: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const [visibleDate, setVisibleDate] = useState(() => toDate(value));
  const selectedDate = toDate(value);

  const days = useMemo(() => {
    const year = visibleDate.getFullYear();
    const month = visibleDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const firstWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1))
    ];
  }, [visibleDate]);

  const shiftMonth = (step: number) => {
    setVisibleDate((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));
  };

  const selectDate = (date: Date) => {
    onChange(toISO(date));
    setOpen(false);
  };

  const openPicker = () => {
    setVisibleDate(selectedDate);
    setOpen(true);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Pressable accessibilityRole="button" onPress={openPicker} style={styles.trigger}>
        <Text style={styles.triggerText}>{formatDateVN(value)}</Text>
        <Ionicons name="calendar-outline" size={20} color={colors.primary} />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <AppCard style={styles.modalCard}>
            <View style={styles.header}>
              <Pressable accessibilityRole="button" onPress={() => shiftMonth(-1)} style={styles.iconButton}>
                <Ionicons name="chevron-back" size={22} color={colors.text} />
              </Pressable>
              <View style={styles.monthTextWrap}>
                <Text style={styles.monthText}>Tháng {visibleDate.getMonth() + 1}</Text>
                <Text style={styles.yearText}>{visibleDate.getFullYear()}</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => shiftMonth(1)} style={styles.iconButton}>
                <Ionicons name="chevron-forward" size={22} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {weekDays.map((day) => (
                <Text key={day} style={styles.weekDay}>
                  {day}
                </Text>
              ))}
            </View>

            <View style={styles.dayGrid}>
              {days.map((date, index) => {
                const isSelected = date ? toISO(date) === toISO(selectedDate) : false;

                return (
                  <Pressable
                    key={date ? toISO(date) : `empty-${index}`}
                    accessibilityRole={date ? "button" : undefined}
                    disabled={!date}
                    onPress={() => date && selectDate(date)}
                    style={[styles.dayCell, isSelected && styles.daySelected]}
                  >
                    {date ? (
                      <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
                        {date.getDate()}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.footer}>
              <AppButton title="Hôm nay" variant="secondary" onPress={() => selectDate(toDate(getTodayISODate()))} />
              <AppButton title="Đóng" variant="ghost" onPress={() => setOpen(false)} />
            </View>
          </AppCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600"
  },
  trigger: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 52,
    paddingHorizontal: 14
  },
  triggerText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  error: {
    color: colors.danger,
    fontSize: 13
  },
  overlay: {
    alignItems: "center",
    backgroundColor: "rgba(17, 24, 39, 0.38)",
    flex: 1,
    justifyContent: "center",
    padding: 20
  },
  modalCard: {
    gap: 14,
    maxWidth: 380,
    width: "100%"
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  iconButton: {
    alignItems: "center",
    borderColor: colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 44
  },
  monthTextWrap: {
    alignItems: "center"
  },
  monthText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800"
  },
  yearText: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 2
  },
  weekRow: {
    flexDirection: "row"
  },
  weekDay: {
    color: colors.muted,
    flex: 1,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center"
  },
  dayGrid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  dayCell: {
    alignItems: "center",
    aspectRatio: 1,
    justifyContent: "center",
    width: "14.2857%"
  },
  daySelected: {
    backgroundColor: colors.primary,
    borderRadius: 8
  },
  dayText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  dayTextSelected: {
    color: colors.surface
  },
  footer: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "flex-end"
  }
});
