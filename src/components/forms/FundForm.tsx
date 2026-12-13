import { Ionicons } from "@expo/vector-icons";
import { Stack } from "expo-router";
import { ComponentProps, useEffect, useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";

import { useCategoryStore } from "../../store/useCategoryStore";
import { colors, radius, spacing } from "../../theme";
import { FundKind, FundPayload } from "../../types";
import { dateToISO, toISODate } from "../../utils/date";
import { FUND_COLORS, FUND_ICONS } from "../../utils/funds";
import { hapticSelection } from "../../utils/haptics";
import { formatCompactMoney, parseMoney } from "../../utils/money";
import { HeaderTextButton } from "../HeaderTextButton";
import { Button } from "../ui/Button";
import { DateField } from "../ui/DateField";
import { FormScreen } from "../ui/FormScreen";
import { MoneyField } from "../ui/MoneyField";
import { SegmentedControl } from "../ui/SegmentedControl";
import { TextField, fieldStyles } from "../ui/TextField";

interface FundFormProps {
  initialValues: FundPayload;
  submitLabel: string;
  onSubmit: (payload: FundPayload) => Promise<void>;
  onDelete?: () => void;
}

const PERCENT_PRESETS = [0, 5, 10, 15, 20, 30, 50];

function defaultTargetDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return dateToISO(date);
}

export function FundForm({ initialValues, submitLabel, onSubmit, onDelete }: FundFormProps) {
  const [kind, setKind] = useState<FundKind>(initialValues.kind);
  const [categoryIds, setCategoryIds] = useState<string[]>(initialValues.categoryIds);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [targetError, setTargetError] = useState<string | null>(null);
  const categories = useCategoryStore((state) => state.data);
  const categoriesLoaded = useCategoryStore((state) => state.loaded);
  const fetchCategories = useCategoryStore((state) => state.fetch);
  const isBudget = kind === "budget";
  const expenseCategories = categories
    .filter((category) => category.type === "expense")
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));

  useEffect(() => {
    if (!categoriesLoaded) {
      void fetchCategories();
    }
  }, [categoriesLoaded, fetchCategories]);

  const [name, setName] = useState(initialValues.name);
  const [icon, setIcon] = useState(initialValues.icon);
  const [color, setColor] = useState(initialValues.color);
  const [target, setTarget] = useState(initialValues.targetAmount ? String(initialValues.targetAmount) : "");
  const [hasDeadline, setHasDeadline] = useState(Boolean(initialValues.targetDate));
  const [deadline, setDeadline] = useState(toISODate(initialValues.targetDate) || defaultTargetDate());
  const [percent, setPercent] = useState(initialValues.allocationPercent);
  const [note, setNote] = useState(initialValues.note);
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleCategory = (id: string) => {
    hapticSelection();
    setCategoryError(null);
    const next = categoryIds.includes(id) ? categoryIds.filter((item) => item !== id) : [...categoryIds, id];
    setCategoryIds(next);
    // Chưa đặt tên → lấy tên danh mục đầu tiên cho nhanh.
    if (!name.trim() && next.length === 1) {
      setName(categories.find((category) => category._id === next[0])?.name ?? "");
    }
  };

  const submit = async () => {
    let invalid = false;
    if (!name.trim()) {
      setNameError(isBudget ? "Vui lòng đặt tên ngân sách" : "Vui lòng đặt tên quỹ");
      invalid = true;
    }
    if (isBudget && !categoryIds.length) {
      setCategoryError("Chọn ít nhất 1 danh mục chi");
      invalid = true;
    }
    if (isBudget && parseMoney(target) <= 0) {
      setTargetError("Nhập hạn mức mỗi tháng");
      invalid = true;
    }
    if (invalid) {
      return;
    }
    try {
      setSaving(true);
      await onSubmit({
        name: name.trim(),
        kind,
        categoryIds: isBudget ? categoryIds : [],
        icon,
        color,
        targetAmount: parseMoney(target),
        targetDate: !isBudget && hasDeadline && parseMoney(target) > 0 ? deadline : null,
        allocationPercent: isBudget ? 0 : percent,
        note: note.trim(),
        archived: initialValues.archived
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{ headerRight: () => <HeaderTextButton title="Lưu" bold loading={saving} onPress={() => void submit()} /> }}
      />
      <FormScreen>
        <SegmentedControl
          value={kind}
          onChange={(next) => {
            hapticSelection();
            setKind(next);
          }}
          options={[
            { value: "saving", label: "Quỹ tiết kiệm" },
            { value: "budget", label: "Ngân sách tháng" }
          ]}
        />
        <Text style={styles.hint}>
          {isBudget
            ? "Đặt hạn mức chi mỗi tháng cho danh mục (vd. Tiền ăn 3tr). Mỗi khoản chi thuộc danh mục sẽ TỰ ĐỘNG trừ vào, sang tháng mới tự làm mới."
            : "Tiền cất riêng cho mục tiêu (mua xe, du lịch, khẩn cấp...). Bạn tự nạp/rút hoặc dùng Chia tiền."}
        </Text>

        {isBudget ? (
          <View style={styles.block}>
            <Text style={fieldStyles.label}>Danh mục chi áp dụng</Text>
            <View style={styles.wrap}>
              {expenseCategories.map((category) => {
                const active = categoryIds.includes(category._id);
                return (
                  <Pressable
                    key={category._id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: active }}
                    onPress={() => toggleCategory(category._id)}
                    style={[styles.percent, active && styles.percentActive]}
                  >
                    <Text style={[styles.percentText, active && styles.percentTextActive]}>
                      {active ? "✓ " : ""}
                      {category.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {categoryError ? <Text style={fieldStyles.error}>{categoryError}</Text> : null}
          </View>
        ) : null}

        <View style={styles.preview}>
          <View style={[styles.previewIcon, { backgroundColor: `${color}22` }]}>
            <Ionicons name={icon as ComponentProps<typeof Ionicons>["name"]} size={28} color={color} />
          </View>
        </View>

        <TextField
          label={isBudget ? "Tên ngân sách" : "Tên quỹ"}
          value={name}
          onChangeText={(value) => {
            setName(value);
            setNameError(null);
          }}
          placeholder={isBudget ? "Ví dụ: Tiền ăn, Đi chợ" : "Ví dụ: Quỹ khẩn cấp, Mua xe, Du lịch"}
          error={nameError ?? undefined}
          autoFocus={!onDelete}
        />

        <View style={styles.block}>
          <Text style={fieldStyles.label}>Biểu tượng</Text>
          <View style={styles.wrap}>
            {FUND_ICONS.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: item === icon }}
                onPress={() => {
                  hapticSelection();
                  setIcon(item);
                }}
                style={[styles.iconChoice, item === icon && { backgroundColor: `${color}22`, borderColor: color }]}
              >
                <Ionicons name={item} size={20} color={item === icon ? color : colors.muted} />
              </Pressable>
            ))}
          </View>
          <View style={styles.wrap}>
            {FUND_COLORS.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityLabel={`Màu ${item}`}
                onPress={() => {
                  hapticSelection();
                  setColor(item);
                }}
                style={[styles.colorChoice, { backgroundColor: item }, item === color && styles.colorActive]}
              >
                {item === color ? <Ionicons name="checkmark" size={16} color={colors.white} /> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <MoneyField
          label={isBudget ? "Hạn mức mỗi tháng" : "Mục tiêu (không bắt buộc)"}
          value={target}
          onChange={(value) => {
            setTarget(value);
            setTargetError(null);
          }}
          error={targetError ?? undefined}
          quickAmounts={isBudget ? [500_000, 1_000_000, 2_000_000, 3_000_000] : [1_000_000, 5_000_000, 10_000_000, 50_000_000]}
        />
        {isBudget && parseMoney(target) > 0 ? (
          <Text style={styles.hint}>
            ≈ {formatCompactMoney(Math.floor(parseMoney(target) / 30 / 1000) * 1000)} mỗi ngày
          </Text>
        ) : null}

        {!isBudget && parseMoney(target) > 0 ? (
          <View style={styles.block}>
            <View style={styles.switchRow}>
              <Text style={fieldStyles.label}>Đặt hạn hoàn thành</Text>
              <Switch
                value={hasDeadline}
                onValueChange={setHasDeadline}
                trackColor={{ true: colors.primary, false: colors.borderStrong }}
              />
            </View>
            {hasDeadline ? <DateField value={deadline} onChange={setDeadline} /> : null}
          </View>
        ) : null}

        {!isBudget ? (
        <View style={styles.block}>
          <Text style={fieldStyles.label}>Tự chia % thu nhập vào quỹ này</Text>
          <View style={styles.wrap}>
            {(PERCENT_PRESETS.includes(percent) ? PERCENT_PRESETS : [...PERCENT_PRESETS, percent].sort((a, b) => a - b)).map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: value === percent }}
                onPress={() => {
                  hapticSelection();
                  setPercent(value);
                }}
                style={[styles.percent, value === percent && styles.percentActive]}
              >
                <Text style={[styles.percentText, value === percent && styles.percentTextActive]}>
                  {value === 0 ? "Không" : `${value}%`}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.hint}>
            Dùng khi bấm &quot;Chia tiền&quot;: ví dụ lương 10tr × {percent || 10}% = {formatCompactMoney(10_000_000 * ((percent || 10) / 100))} vào quỹ.
          </Text>
        </View>
        ) : null}

        <TextField label="Ghi chú" value={note} onChangeText={setNote} multiline placeholder="Không bắt buộc" />

        <View style={styles.actions}>
          <Button title={submitLabel} icon="checkmark-circle" loading={saving} onPress={() => void submit()} />
          {onDelete ? <Button title={isBudget ? "Xóa ngân sách" : "Xóa quỹ"} icon="trash-outline" variant="dangerTinted" onPress={onDelete} /> : null}
        </View>
      </FormScreen>
    </>
  );
}

const styles = StyleSheet.create({
  preview: {
    alignItems: "center"
  },
  previewIcon: {
    alignItems: "center",
    borderRadius: 20,
    height: 64,
    justifyContent: "center",
    width: 64
  },
  block: {
    gap: spacing.sm
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  iconChoice: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  colorChoice: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 32,
    justifyContent: "center",
    width: 32
  },
  colorActive: {
    borderColor: colors.white,
    borderWidth: 2,
    transform: [{ scale: 1.1 }]
  },
  switchRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  percent: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  percentActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary
  },
  percentText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "700"
  },
  percentTextActive: {
    color: colors.primaryPressed
  },
  hint: {
    color: colors.muted,
    fontSize: 13
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm
  }
});
