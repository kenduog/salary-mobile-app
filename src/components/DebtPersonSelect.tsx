import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { DebtPerson } from "../types";
import { AppCard } from "./AppCard";

interface DebtPersonSelectProps {
  value: string;
  persons: DebtPerson[];
  error?: string;
  onChange: (id: string) => void;
}

export function DebtPersonSelect({ value, persons, error, onChange }: DebtPersonSelectProps) {
  const [open, setOpen] = useState(false);
  const sortedPersons = useMemo(
    () => [...persons].sort((a, b) => a.name.localeCompare(b.name)),
    [persons]
  );
  const selected = sortedPersons.find((item) => item._id === value);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Người công nợ</Text>
      <Pressable
        accessibilityRole="button"
        disabled={!sortedPersons.length}
        onPress={() => setOpen((current) => !current)}
        style={[styles.selectButton, !sortedPersons.length && styles.selectButtonDisabled]}
      >
        <Text style={[styles.selectedText, !selected && styles.placeholder]} numberOfLines={1}>
          {selected ? selected.name : sortedPersons.length ? "Chọn người công nợ" : "Chưa có người công nợ"}
        </Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={20}
          color={sortedPersons.length ? colors.text : colors.muted}
        />
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!sortedPersons.length ? (
        <Text style={styles.emptyText}>Vào Cấu hình để tạo người công nợ trước.</Text>
      ) : null}

      {open ? (
        <AppCard style={styles.menu}>
          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {sortedPersons.map((person) => (
              <Pressable
                key={person._id}
                accessibilityRole="button"
                onPress={() => {
                  onChange(person._id);
                  setOpen(false);
                }}
                style={[styles.option, value === person._id && styles.optionActive]}
              >
                <Text style={styles.optionName} numberOfLines={1}>
                  {person.name}
                </Text>
                {value === person._id ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                ) : null}
              </Pressable>
            ))}
          </ScrollView>
        </AppCard>
      ) : null}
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
  selectButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  selectButtonDisabled: {
    opacity: 0.72
  },
  selectedText: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
  },
  placeholder: {
    color: colors.muted,
    fontWeight: "600"
  },
  menu: {
    gap: 8,
    maxHeight: 280,
    padding: 8
  },
  option: {
    alignItems: "center",
    borderRadius: 8,
    flexDirection: "row",
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 10,
    paddingVertical: 8
  },
  optionActive: {
    backgroundColor: colors.primarySoft
  },
  optionName: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "700"
  },
  error: {
    color: colors.danger,
    fontSize: 13
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14
  }
});
