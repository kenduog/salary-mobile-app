import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors } from "../constants/colors";
import { Category, CategoryType } from "../types";
import { categoryTypeLabel } from "../utils/labels";
import { AppButton } from "./AppButton";
import { AppCard } from "./AppCard";
import { AppInput } from "./AppInput";

interface CategorySelectProps {
  value: string;
  categories: Category[];
  error?: string;
  onChange: (id: string) => void;
  onCreate: (payload: { name: string; type: CategoryType }) => Promise<Category>;
}

export function CategorySelect({
  value,
  categories,
  error,
  onChange,
  onCreate
}: CategorySelectProps) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<CategoryType>("expense");
  const [creating, setCreating] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name)),
    [categories]
  );
  const selected = sortedCategories.find((item) => item._id === value);

  const handleCreate = async () => {
    const name = newName.trim();
    const existing = sortedCategories.find(
      (item) => item.name.trim().toLowerCase() === name.toLowerCase()
    );

    if (!name) {
      setLocalError("Tên danh mục là bắt buộc");
      return;
    }

    if (existing) {
      onChange(existing._id);
      setNewName("");
      setAdding(false);
      setOpen(false);
      setLocalError(null);
      return;
    }

    try {
      setCreating(true);
      const created = await onCreate({ name, type: newType });
      onChange(created._id);
      setNewName("");
      setAdding(false);
      setOpen(false);
      setLocalError(null);
    } catch (createError) {
      setLocalError(createError instanceof Error ? createError.message : "Không thể tạo danh mục");
    } finally {
      setCreating(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Danh mục</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen((current) => !current)}
        style={styles.selectButton}
      >
        <View style={styles.selectedTextWrap}>
          <Text style={[styles.selectedText, !selected && styles.placeholder]}>
            {selected ? selected.name : "Chọn danh mục"}
          </Text>
          {selected ? (
            <Text style={styles.selectedMeta}>{categoryTypeLabel[selected.type]}</Text>
          ) : null}
        </View>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={20} color={colors.text} />
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {open ? (
        <AppCard style={styles.menu}>
          {sortedCategories.map((item) => (
            <Pressable
              key={item._id}
              accessibilityRole="button"
              onPress={() => {
                onChange(item._id);
                setOpen(false);
                setAdding(false);
              }}
              style={[styles.option, value === item._id && styles.optionActive]}
            >
              <View style={styles.optionTextWrap}>
                <Text style={styles.optionName}>{item.name}</Text>
                <Text style={styles.optionMeta}>{categoryTypeLabel[item.type]}</Text>
              </View>
              {value === item._id ? (
                <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
              ) : null}
            </Pressable>
          ))}

          <Pressable
            accessibilityRole="button"
            onPress={() => setAdding(true)}
            style={[styles.option, styles.addOption]}
          >
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.addText}>Thêm danh mục mới</Text>
          </Pressable>

          {adding ? (
            <View style={styles.addBox}>
              <AppInput
                label="Tên danh mục mới"
                value={newName}
                onChangeText={setNewName}
                placeholder="Ví dụ: Tiền điện"
              />
              <View style={styles.typeRow}>
                <AppButton
                  title="Thu"
                  variant={newType === "income" ? "primary" : "secondary"}
                  onPress={() => setNewType("income")}
                  style={styles.typeButton}
                />
                <AppButton
                  title="Chi"
                  variant={newType === "expense" ? "primary" : "secondary"}
                  onPress={() => setNewType("expense")}
                  style={styles.typeButton}
                />
              </View>
              {localError ? <Text style={styles.error}>{localError}</Text> : null}
              <AppButton
                title="Tạo và chọn"
                icon="checkmark-circle-outline"
                onPress={handleCreate}
                disabled={creating}
              />
            </View>
          ) : null}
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
  selectedTextWrap: {
    flex: 1,
    gap: 2
  },
  selectedText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  placeholder: {
    color: colors.muted,
    fontWeight: "600"
  },
  selectedMeta: {
    color: colors.muted,
    fontSize: 12
  },
  menu: {
    gap: 8,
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
  optionTextWrap: {
    flex: 1,
    gap: 2
  },
  optionName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  optionMeta: {
    color: colors.muted,
    fontSize: 12
  },
  addOption: {
    borderColor: colors.border,
    borderTopWidth: 1
  },
  addText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700"
  },
  addBox: {
    borderColor: colors.border,
    borderTopWidth: 1,
    gap: 10,
    paddingTop: 12
  },
  typeRow: {
    flexDirection: "row",
    gap: 10
  },
  typeButton: {
    flex: 1
  },
  error: {
    color: colors.danger,
    fontSize: 13
  }
});
