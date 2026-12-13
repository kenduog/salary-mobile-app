import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View } from "react-native";

import { AutoAllocateSetting, fetchAutoAllocate, saveAutoAllocate } from "../api/settings";
import { getApiErrorMessage } from "../api/client";
import { useCategoryStore } from "../store/useCategoryStore";
import { colors, radius, spacing } from "../theme";
import { Fund } from "../types";
import { hapticSelection } from "../utils/haptics";
import { showError, showSuccess } from "../utils/toast";
import { Card } from "./ui/Card";

interface AutoAllocateCardProps {
  /** Quỹ tiết kiệm đang có – để hiện tổng % sẽ được chia. */
  funds: Fund[];
}

/**
 * Tự động chia: chọn các loại thu nhập (Lương, Thưởng...). Mỗi khi thêm khoản thu thuộc
 * các loại này, server tự chia vào quỹ theo % của từng quỹ; sửa/xóa khoản thu thì tính lại.
 */
export function AutoAllocateCard({ funds }: AutoAllocateCardProps) {
  const categories = useCategoryStore((state) => state.data);
  const loaded = useCategoryStore((state) => state.loaded);
  const fetchCategories = useCategoryStore((state) => state.fetch);
  const [setting, setSetting] = useState<AutoAllocateSetting | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loaded) {
      void fetchCategories();
    }
  }, [loaded, fetchCategories]);

  useEffect(() => {
    fetchAutoAllocate()
      .then(setSetting)
      .catch(() => setSetting({ enabled: false, categoryIds: [] }));
  }, []);

  const incomeCategories = categories
    .filter((category) => category.type === "income")
    .sort((a, b) => a.name.localeCompare(b.name, "vi"));
  const percentFunds = funds.filter((fund) => fund.allocationPercent > 0);
  const totalPercent = percentFunds.reduce((sum, fund) => sum + fund.allocationPercent, 0);

  const save = async (next: AutoAllocateSetting) => {
    const previous = setting;
    setSetting(next);
    try {
      setSaving(true);
      setSetting(await saveAutoAllocate(next));
    } catch (error) {
      setSetting(previous);
      showError(getApiErrorMessage(error, "Không thể lưu cài đặt tự chia"));
    } finally {
      setSaving(false);
    }
  };

  if (!setting) {
    return (
      <Card>
        <ActivityIndicator color={colors.primary} />
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <Text style={styles.title}>Tự động chia khi có thu nhập</Text>
          <Text style={styles.subtitle}>
            Thêm khoản thu thuộc loại đã chọn → tự chia vào quỹ theo %. Sửa/xóa khoản thu sẽ tự chia lại.
          </Text>
        </View>
        {saving ? <ActivityIndicator color={colors.primary} /> : null}
        <Switch
          value={setting.enabled}
          onValueChange={(enabled) => {
            void save({ ...setting, enabled }).then(() => {
              if (enabled) {
                showSuccess("Đã bật tự động chia");
              }
            });
          }}
          trackColor={{ true: colors.primary, false: colors.borderStrong }}
        />
      </View>

      {setting.enabled ? (
        <>
          <Text style={styles.label}>Loại thu nhập được chia (chọn nhiều)</Text>
          <View style={styles.wrap}>
            {incomeCategories.map((category) => {
              const active = setting.categoryIds.includes(category._id);
              return (
                <Pressable
                  key={category._id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: active }}
                  onPress={() => {
                    hapticSelection();
                    const categoryIds = active
                      ? setting.categoryIds.filter((id) => id !== category._id)
                      : [...setting.categoryIds, category._id];
                    void save({ ...setting, categoryIds });
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {active ? "✓ " : ""}
                    {category.name}
                  </Text>
                </Pressable>
              );
            })}
            {!incomeCategories.length ? <Text style={styles.subtitle}>Chưa có danh mục thu nào.</Text> : null}
          </View>
          <Text style={[styles.summary, !percentFunds.length && { color: colors.warning }]}>
            {percentFunds.length
              ? `Mỗi khoản thu sẽ chia ${totalPercent}% vào ${percentFunds.length} quỹ: ${percentFunds
                  .map((fund) => `${fund.name} ${fund.allocationPercent}%`)
                  .join(", ")}`
              : "Chưa quỹ nào đặt % – vào Sửa quỹ để đặt % (hoặc dùng quy tắc 6 hũ / 50/30/20)."}
          </Text>
          {totalPercent > 100 ? <Text style={styles.warn}>Tổng % đang vượt 100%, hãy giảm bớt.</Text> : null}
        </>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md
  },
  flex: {
    flex: 1,
    gap: 2
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "700"
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  chipActive: {
    backgroundColor: colors.incomeSoft,
    borderColor: colors.income
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "600"
  },
  chipTextActive: {
    color: colors.income
  },
  summary: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: "600"
  },
  warn: {
    color: colors.expense,
    fontSize: 13,
    fontWeight: "600"
  }
});
