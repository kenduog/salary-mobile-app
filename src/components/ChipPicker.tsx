import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { colors, radius, spacing } from "../theme";
import { hapticSelection } from "../utils/haptics";
import { errorMessage } from "../utils/toast";
import { Button } from "./ui/Button";
import { fieldStyles } from "./ui/TextField";

export interface ChipOption {
  id: string;
  label: string;
}

interface ChipPickerProps {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (id: string) => void;
  error?: string;
  accentColor?: string;
  accentSoft?: string;
  emptyText?: string;
  addLabel: string;
  addPlaceholder: string;
  /** Tạo mới rồi trả về id để chọn luôn. */
  onCreate: (name: string) => Promise<string>;
  /** id gợi ý (hay dùng) – hiện lên đầu, phần còn lại thu gọn. */
  suggestedIds?: string[];
}

/** Chọn nhanh bằng chip (thay dropdown cũ phải mở/cuộn), có thể thêm mới ngay tại chỗ. */
export function ChipPicker({
  label,
  options,
  value,
  onChange,
  error,
  accentColor = colors.primary,
  accentSoft = colors.primarySoft,
  emptyText,
  addLabel,
  addPlaceholder,
  onCreate,
  suggestedIds = []
}: ChipPickerProps) {
  const [showAll, setShowAll] = useState(false);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const sorted = [...options].sort((a, b) => a.label.localeCompare(b.label, "vi"));
  const suggested = suggestedIds
    .map((id) => options.find((option) => option.id === id))
    .filter((option): option is ChipOption => Boolean(option));
  const rest = sorted.filter((option) => !suggested.some((item) => item.id === option.id));
  // Thu gọn danh sách dài: chỉ hiện gợi ý + mục đang chọn, bấm "Xem tất cả" để mở.
  const collapsed = suggested.length > 0 && rest.length > 0 && !showAll;
  const selectedInRest = rest.find((option) => option.id === value);
  const visibleRest = collapsed ? (selectedInRest ? [selectedInRest] : []) : rest;

  const renderChip = (option: ChipOption, highlight?: boolean) => {
    const active = option.id === value;
    return (
      <Pressable
        key={option.id}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => {
          hapticSelection();
          onChange(option.id);
        }}
        style={[
          styles.chip,
          highlight && !active && styles.chipSuggested,
          active && { backgroundColor: accentSoft, borderColor: accentColor }
        ]}
      >
        {active ? <Ionicons name="checkmark" size={15} color={accentColor} /> : null}
        <Text style={[styles.chipText, active && { color: accentColor }]} numberOfLines={1}>
          {option.label}
        </Text>
      </Pressable>
    );
  };

  const submit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setLocalError("Vui lòng nhập tên");
      return;
    }

    const existing = options.find((option) => option.label.trim().toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      onChange(existing.id);
      reset();
      return;
    }

    try {
      setCreating(true);
      setLocalError(null);
      const id = await onCreate(trimmed);
      onChange(id);
      reset();
    } catch (createError) {
      setLocalError(errorMessage(createError, "Không thể tạo mới"));
    } finally {
      setCreating(false);
    }
  };

  const reset = () => {
    setName("");
    setAdding(false);
    setLocalError(null);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={fieldStyles.label}>{label}</Text>
      {suggested.length ? (
        <>
          <Text style={styles.groupLabel}>⭐ Hay dùng</Text>
          <View style={styles.chips}>{suggested.map((option) => renderChip(option, true))}</View>
          {rest.length ? <Text style={styles.groupLabel}>Khác</Text> : null}
        </>
      ) : null}
      <View style={styles.chips}>
        {visibleRest.map((option) => renderChip(option))}
        {collapsed ? (
          <Pressable accessibilityRole="button" onPress={() => setShowAll(true)} style={[styles.chip, styles.moreChip]}>
            <Text style={[styles.chipText, styles.moreText]}>Xem tất cả ({rest.length})</Text>
            <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
          </Pressable>
        ) : null}
        {!adding ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setAdding(true)}
            style={[styles.chip, styles.addChip]}
          >
            <Ionicons name="add" size={16} color={colors.primary} />
            <Text style={[styles.chipText, styles.addText]}>{addLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      {!sorted.length && emptyText && !adding ? <Text style={styles.empty}>{emptyText}</Text> : null}

      {adding ? (
        <View style={styles.addBox}>
          <TextInput
            autoFocus
            value={name}
            onChangeText={setName}
            placeholder={addPlaceholder}
            placeholderTextColor={colors.placeholder}
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
            style={styles.input}
          />
          <View style={styles.addActions}>
            <Button title="Hủy" variant="secondary" size="sm" onPress={reset} style={styles.flex} />
            <Button title="Thêm và chọn" size="sm" icon="checkmark" loading={creating} onPress={() => void submit()} style={styles.flex} />
          </View>
          {localError ? <Text style={fieldStyles.error}>{localError}</Text> : null}
        </View>
      ) : null}

      {error ? <Text style={fieldStyles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  chip: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 4,
    maxWidth: "100%",
    minHeight: 38,
    paddingHorizontal: 14
  },
  chipText: {
    color: colors.textSecondary,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "600"
  },
  chipSuggested: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FCD34D"
  },
  groupLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  moreChip: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.surfaceMuted
  },
  moreText: {
    fontWeight: "700"
  },
  addChip: {
    borderColor: colors.primary,
    borderStyle: "dashed"
  },
  addText: {
    color: colors.primary,
    fontWeight: "700"
  },
  empty: {
    color: colors.muted,
    fontSize: 13
  },
  addBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    gap: spacing.sm,
    padding: spacing.md
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    color: colors.text,
    fontSize: 16,
    minHeight: 44,
    paddingHorizontal: 12
  },
  addActions: {
    flexDirection: "row",
    gap: spacing.sm
  },
  flex: {
    flex: 1
  }
});
