import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { getApiErrorMessage } from "../api/client";
import { getDashboard } from "../api/dashboard";
import { colors, radius, spacing } from "../theme";
import { getCurrentMonthYear } from "../utils/date";
import { hapticSelection } from "../utils/haptics";
import { formatMoney, parseMoney } from "../utils/money";
import { loadJSON, saveJSON } from "../utils/storage";
import { Button } from "./ui/Button";
import { MoneyField } from "./ui/MoneyField";
import { MoneyText } from "./ui/MoneyText";
import { Sheet } from "./ui/Sheet";

interface BalanceAdjustSheetProps {
  visible: boolean;
  submitting?: boolean;
  onConfirm: (target: number) => void;
  onClose: () => void;
}

interface Source {
  id: string;
  name: string;
  amount: string;
  /** Nguồn âm, vd. thẻ tín dụng đang nợ → trừ khỏi tổng. */
  negative?: boolean;
}

const STORAGE_KEY = "balance-sources-v1";
const DEFAULT_SOURCES: Source[] = [
  { id: "atm-1", name: "Thẻ ATM 1", amount: "" },
  { id: "atm-2", name: "Thẻ ATM 2", amount: "" },
  { id: "cash", name: "Tiền mặt", amount: "" }
];

/**
 * Cân bằng số dư theo từng nguồn tiền (2 thẻ ATM, tiền mặt...): nhập số dư từng nơi,
 * app tự cộng/trừ ra tổng thực tế. Tên + số lần trước được nhớ lại trên máy.
 * Server so với số dư tính đến hết THÁNG HIỆN TẠI nên sheet tự tải số dư đó.
 */
export function BalanceAdjustSheet({ visible, submitting, onConfirm, onClose }: BalanceAdjustSheetProps) {
  const [current, setCurrent] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sources, setSources] = useState<Source[]>(DEFAULT_SOURCES);

  useEffect(() => {
    if (!visible) {
      return;
    }
    let cancelled = false;
    setCurrent(null);
    setLoadError(null);
    void loadJSON<Source[]>(STORAGE_KEY, DEFAULT_SOURCES).then((saved) => {
      if (!cancelled) {
        setSources(saved.length ? saved : DEFAULT_SOURCES);
      }
    });
    const { year, month } = getCurrentMonthYear();
    getDashboard(year, month)
      .then((data) => {
        if (!cancelled) {
          setCurrent(data?.cumulativeBalance ?? 0);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(getApiErrorMessage(error, "Không thể tải số dư hiện tại"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [visible]);

  const total = sources.reduce((sum, source) => sum + (source.negative ? -1 : 1) * parseMoney(source.amount), 0);
  const hasInput = sources.some((source) => source.amount);
  const diff = current === null ? 0 : total - current;

  const update = (id: string, patch: Partial<Source>) =>
    setSources((list) => list.map((source) => (source.id === id ? { ...source, ...patch } : source)));

  const addSource = () => {
    hapticSelection();
    setSources((list) => [...list, { id: `s-${Date.now()}`, name: `Nguồn ${list.length + 1}`, amount: "" }]);
  };

  const removeSource = (id: string) => setSources((list) => list.filter((source) => source.id !== id));

  const confirm = () => {
    void saveJSON(STORAGE_KEY, sources);
    onConfirm(Math.max(total, 0));
  };

  let preview = "Nhập số dư của từng thẻ / ví";
  let previewColor: string = colors.muted;
  if (current !== null && hasInput) {
    if (total < 0) {
      preview = "Tổng đang âm – số dư thực tế phải từ 0 trở lên";
      previewColor = colors.danger;
    } else if (diff === 0) {
      preview = "Số dư đã khớp, không cần điều chỉnh";
    } else if (diff > 0) {
      preview = `Sẽ tạo khoản thu ${formatMoney(diff)} đ`;
      previewColor = colors.income;
    } else {
      preview = `Sẽ tạo khoản chi ${formatMoney(-diff)} đ`;
      previewColor = colors.expense;
    }
  }

  return (
    <Sheet visible={visible} title="Cân bằng số dư" subtitle="Nhập số dư từng thẻ / ví, app tự cộng tổng và tạo khoản chênh lệch." onClose={onClose}>
      <View style={styles.sources}>
        {sources.map((source) => (
          <View key={source.id} style={styles.sourceRow}>
            <View style={styles.sourceHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={source.negative ? "Đang trừ, chạm để cộng" : "Đang cộng, chạm để trừ"}
                onPress={() => update(source.id, { negative: !source.negative })}
                style={[styles.sign, source.negative ? styles.signMinus : styles.signPlus]}
              >
                <Text style={[styles.signText, { color: source.negative ? colors.expense : colors.income }]}>
                  {source.negative ? "−" : "+"}
                </Text>
              </Pressable>
              <TextInput
                value={source.name}
                onChangeText={(name) => update(source.id, { name })}
                placeholder="Tên nguồn"
                placeholderTextColor={colors.placeholder}
                style={styles.sourceName}
              />
              {sources.length > 1 ? (
                <Pressable accessibilityRole="button" accessibilityLabel={`Xóa ${source.name}`} hitSlop={8} onPress={() => removeSource(source.id)}>
                  <Ionicons name="close-circle" size={20} color={colors.placeholder} />
                </Pressable>
              ) : null}
            </View>
            <MoneyField compact value={source.amount} onChange={(amount) => update(source.id, { amount })} />
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={addSource} style={styles.addRow}>
          <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
          <Text style={styles.addText}>Thêm thẻ / ví</Text>
        </Pressable>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tổng thực tế</Text>
          <MoneyText value={total} tone={total < 0 ? "expense" : "neutral"} style={styles.summaryValue} />
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Số dư trên app</Text>
          {current === null && !loadError ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <MoneyText value={current ?? 0} style={styles.summaryValueMuted} />
          )}
        </View>
      </View>
      {loadError ? <Text style={styles.error}>{loadError}</Text> : null}
      <Text style={[styles.preview, { color: previewColor }]}>{preview}</Text>

      <View style={styles.footer}>
        <Button title="Hủy" variant="secondary" onPress={onClose} style={styles.flex} />
        <Button
          title="Xác nhận"
          icon="checkmark"
          loading={submitting}
          disabled={current === null || !hasInput || total < 0}
          onPress={confirm}
          style={styles.flex}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  sources: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    gap: spacing.md,
    padding: spacing.md
  },
  sourceRow: {
    gap: 6
  },
  sourceHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  sign: {
    alignItems: "center",
    borderRadius: 8,
    height: 26,
    justifyContent: "center",
    width: 26
  },
  signPlus: {
    backgroundColor: colors.incomeSoft
  },
  signMinus: {
    backgroundColor: colors.expenseSoft
  },
  signText: {
    fontSize: 17,
    fontWeight: "800",
    lineHeight: 20
  },
  sourceName: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    paddingVertical: 4
  },
  addRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    paddingVertical: 4
  },
  addText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700"
  },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    gap: spacing.sm,
    padding: spacing.lg
  },
  summaryRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "600"
  },
  summaryValue: {
    fontSize: 20,
    maxWidth: "60%"
  },
  summaryValueMuted: {
    color: colors.textSecondary,
    fontSize: 16,
    maxWidth: "60%"
  },
  error: {
    color: colors.danger,
    fontSize: 13
  },
  preview: {
    fontSize: 15,
    fontWeight: "700"
  },
  footer: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.sm
  },
  flex: {
    flex: 1
  }
});
