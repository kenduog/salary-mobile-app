import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import { ComponentProps, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { getDashboard } from "@/src/api/dashboard";
import { AutoAllocateCard } from "@/src/components/AutoAllocateCard";
import { HeaderTextButton } from "@/src/components/HeaderTextButton";
import { ModalCancel } from "@/src/components/ModalCancel";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { FormScreen } from "@/src/components/ui/FormScreen";
import { MoneyField } from "@/src/components/ui/MoneyField";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { SectionHeader } from "@/src/components/ui/SectionHeader";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { fieldStyles } from "@/src/components/ui/TextField";
import { useFundStore } from "@/src/store/useFundStore";
import { colors, radius, spacing } from "@/src/theme";
import { getCurrentMonthYear } from "@/src/utils/date";
import { ALLOCATION_RULES, AllocationRule, monthlyNeeded } from "@/src/utils/funds";
import { hapticSelection } from "@/src/utils/haptics";
import { formatMoney, parseMoney } from "@/src/utils/money";
import { errorMessage, showError, showSuccess } from "@/src/utils/toast";

type Mode = "funds" | AllocationRule["id"];
type IconName = ComponentProps<typeof Ionicons>["name"];

/** Làm tròn xuống nghìn đồng cho dễ chuyển khoản. */
function roundK(value: number) {
  return Math.floor(value / 1000) * 1000;
}

export default function AllocateScreen() {
  const funds = useFundStore((state) => state.data);
  const loaded = useFundStore((state) => state.loaded);
  const fetchFunds = useFundStore((state) => state.fetch);
  const allocate = useFundStore((state) => state.allocate);
  const createFund = useFundStore((state) => state.create);

  const [income, setIncome] = useState("");
  const [monthIncome, setMonthIncome] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("funds");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loaded) {
      void fetchFunds();
    }
    const { year, month } = getCurrentMonthYear();
    getDashboard(year, month)
      .then((data) => setMonthIncome(data?.totalIncome ?? null))
      .catch(() => setMonthIncome(null));
  }, [fetchFunds, loaded]);

  const active = useMemo(() => funds.filter((fund) => !fund.archived && fund.kind !== "budget"), [funds]);
  const amount = parseMoney(income);
  const rule = ALLOCATION_RULES.find((item) => item.id === mode);

  // Chế độ "Theo quỹ": mỗi quỹ nhận allocationPercent% thu nhập,
  // quỹ không đặt % nhưng có hạn mục tiêu → gợi ý số cần để dành mỗi tháng.
  const fundPlan = active.map((fund) => {
    let suggested = 0;
    let reason = "Chưa đặt % – nhập tay nếu muốn";
    if (fund.allocationPercent > 0) {
      suggested = roundK((amount * fund.allocationPercent) / 100);
      reason = `${fund.allocationPercent}% thu nhập`;
    } else if (monthlyNeeded(fund)) {
      suggested = monthlyNeeded(fund) ?? 0;
      reason = "Cần mỗi tháng để kịp mục tiêu";
    }
    const value = overrides[fund._id] ?? (amount > 0 && suggested > 0 ? String(suggested) : "");
    return { fund, suggested, reason, value };
  });
  const fundTotal = fundPlan.reduce((sum, item) => sum + parseMoney(item.value), 0);
  const leftover = amount - fundTotal;

  const changeMode = (next: Mode) => {
    hapticSelection();
    setMode(next);
  };

  const submitFunds = async () => {
    const items = fundPlan
      .map((item) => ({ fundId: item.fund._id, amount: parseMoney(item.value) }))
      .filter((item) => item.amount > 0);
    if (!items.length) {
      showError("Chưa có quỹ nào nhận tiền");
      return;
    }
    try {
      setSaving(true);
      await allocate(items, amount ? `Chia từ thu nhập ${formatMoney(amount)} đ` : "Chia tiền");
      showSuccess(`Đã chia ${formatMoney(items.reduce((sum, item) => sum + item.amount, 0))} đ vào ${items.length} quỹ`);
      router.back();
    } catch (error) {
      showError(errorMessage(error, "Không thể chia tiền"));
    } finally {
      setSaving(false);
    }
  };

  /** Tạo các quỹ còn thiếu theo quy tắc (chỉ phần tiết kiệm), đặt sẵn % rồi chuyển về chế độ Theo quỹ. */
  const applyRule = async (selected: AllocationRule) => {
    const savingParts = selected.parts.filter((part) => part.saving);
    try {
      setSaving(true);
      for (const part of savingParts) {
        const exists = active.some((fund) => fund.name.toLowerCase() === part.name.toLowerCase());
        if (!exists) {
          await createFund({
            name: part.name,
            kind: "saving",
            categoryIds: [],
            icon: part.icon,
            color: part.color,
            targetAmount: 0,
            targetDate: null,
            allocationPercent: part.percent,
            note: part.description
          });
        }
      }
      setOverrides({});
      setMode("funds");
      showSuccess("Đã tạo quỹ theo quy tắc – kiểm tra số tiền rồi bấm Chia");
    } catch (error) {
      showError(errorMessage(error, "Không thể tạo quỹ"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ModalCancel />
      <Stack.Screen
        options={{
          headerRight: () =>
            mode === "funds" ? <HeaderTextButton title="Chia" bold loading={saving} onPress={() => void submitFunds()} /> : null
        }}
      />
      <FormScreen>
        <MoneyField
          label="Số tiền cần chia (vd. lương tháng)"
          value={income}
          onChange={(value) => {
            setIncome(value);
            setOverrides({});
          }}
          large
          autoFocus
          suggestions={monthIncome ? [monthIncome] : undefined}
          quickAmounts={[5_000_000, 10_000_000, 15_000_000, 20_000_000]}
        />
        {monthIncome ? (
          <Text style={styles.hint}>Thu nhập tháng này: {formatMoney(monthIncome)} đ – chạm &quot;Hay nhập&quot; để dùng.</Text>
        ) : null}

        <SegmentedControl
          value={mode}
          onChange={changeMode}
          options={[
            { value: "funds", label: "Theo quỹ" },
            { value: "jars", label: "6 hũ" },
            { value: "503020", label: "50/30/20" }
          ]}
        />

        {mode === "funds" ? (
          <>
            {active.length ? (
              <View style={styles.list}>
                {fundPlan.map((item) => (
                  <Card key={item.fund._id} style={styles.fundRow}>
                    <View style={styles.fundHeader}>
                      <View style={[styles.icon, { backgroundColor: `${item.fund.color}22` }]}>
                        <Ionicons name={item.fund.icon as IconName} size={18} color={item.fund.color} />
                      </View>
                      <View style={styles.flex}>
                        <Text style={styles.fundName} numberOfLines={1}>
                          {item.fund.name}
                        </Text>
                        <Text style={styles.reason}>{item.reason}</Text>
                      </View>
                    </View>
                    <MoneyField
                      compact
                      value={item.value}
                      onChange={(value) => setOverrides((current) => ({ ...current, [item.fund._id]: value }))}
                    />
                  </Card>
                ))}
              </View>
            ) : (
              <Card>
                <Text style={styles.empty}>
                  Bạn chưa có quỹ nào. Chọn &quot;6 hũ&quot; hoặc &quot;50/30/20&quot; để tạo nhanh, hoặc tạo quỹ riêng.
                </Text>
                <Button title="Tạo quỹ" icon="add" variant="tinted" onPress={() => router.push("/funds/create")} />
              </Card>
            )}

            <AutoAllocateCard funds={active} />
            <Card style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Vào các quỹ</Text>
                <MoneyText value={fundTotal} tone="income" style={styles.summaryValue} />
              </View>
              {amount > 0 ? (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{leftover >= 0 ? "Còn lại để chi tiêu" : "Vượt số tiền chia"}</Text>
                  <MoneyText value={Math.abs(leftover)} tone={leftover >= 0 ? "neutral" : "expense"} style={styles.summaryValue} />
                </View>
              ) : null}
            </Card>
            <Button title="Chia vào quỹ" icon="checkmark-circle" loading={saving} disabled={fundTotal <= 0} onPress={() => void submitFunds()} />
          </>
        ) : rule ? (
          <>
            <Text style={styles.hint}>{rule.description}</Text>
            <View style={styles.list}>
              {rule.parts.map((part) => (
                <View key={part.name} style={styles.partRow}>
                  <View style={[styles.icon, { backgroundColor: `${part.color}22` }]}>
                    <Ionicons name={part.icon as IconName} size={18} color={part.color} />
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.fundName}>
                      {part.name} · {part.percent}%
                    </Text>
                    <Text style={styles.reason}>{part.description}</Text>
                  </View>
                  <View style={styles.partAmount}>
                    <MoneyText value={roundK((amount * part.percent) / 100)} style={styles.partValue} />
                    {part.saving ? <Text style={styles.badge}>Vào quỹ</Text> : <Text style={styles.badgeMuted}>Chi tiêu</Text>}
                  </View>
                </View>
              ))}
            </View>
            <SectionHeader title="Áp dụng" />
            <Text style={styles.hint}>
              Tạo các quỹ có nhãn &quot;Vào quỹ&quot; (bỏ qua quỹ đã có cùng tên) với % sẵn, rồi chuyển sang &quot;Theo quỹ&quot; để chia.
            </Text>
            <Button title={`Dùng quy tắc ${rule.name}`} icon="sparkles" loading={saving} onPress={() => void applyRule(rule)} />
          </>
        ) : null}
        <Text style={[fieldStyles.label, styles.footnote]}>
          Chia tiền chỉ ghi vào quỹ, không tạo khoản chi – số dư tổng không đổi, chỉ phần &quot;có thể chi tiêu&quot; giảm.
        </Text>
      </FormScreen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  hint: {
    color: colors.muted,
    fontSize: 13
  },
  list: {
    gap: spacing.md
  },
  fundRow: {
    gap: spacing.sm
  },
  fundHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md
  },
  icon: {
    alignItems: "center",
    borderRadius: 10,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  fundName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700"
  },
  reason: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  empty: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: spacing.md
  },
  summary: {
    gap: spacing.sm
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
    fontSize: 17,
    maxWidth: "55%"
  },
  partRow: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md
  },
  partAmount: {
    alignItems: "flex-end",
    gap: 2
  },
  partValue: {
    fontSize: 15
  },
  badge: {
    color: colors.income,
    fontSize: 11,
    fontWeight: "700"
  },
  badgeMuted: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700"
  },
  footnote: {
    color: colors.muted,
    fontWeight: "500",
    marginTop: spacing.sm
  }
});
