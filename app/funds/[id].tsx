import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { ComponentProps, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { FundEntrySheet, FundEntryMode } from "@/src/components/FundEntrySheet";
import { HeaderTextButton } from "@/src/components/HeaderTextButton";
import { NotFound } from "@/src/components/NotFound";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ListGroup, ListRow } from "@/src/components/ui/ListGroup";
import { MoneyText } from "@/src/components/ui/MoneyText";
import { ProgressBar } from "@/src/components/ui/ProgressBar";
import { SectionHeader } from "@/src/components/ui/SectionHeader";
import { useFocusFetch } from "@/src/hooks/useFocusFetch";
import { useFundStore } from "@/src/store/useFundStore";
import { colors, radius, spacing } from "@/src/theme";
import { showActionSheet } from "@/src/utils/actionSheet";
import { formatDateVN } from "@/src/utils/date";
import { fundProgress, fundRemaining, isOverdue, monthlyNeeded, monthsUntil } from "@/src/utils/funds";
import { formatMoney } from "@/src/utils/money";
import { firstParam } from "@/src/utils/params";
import { confirmDestructive, errorMessage, showError, showSuccess } from "@/src/utils/toast";

export default function FundDetailScreen() {
  const id = firstParam(useLocalSearchParams<{ id: string }>().id) ?? "";
  const fund = useFundStore((state) => state.data.find((entry) => entry._id === id));
  const loaded = useFundStore((state) => state.loaded);
  const loading = useFundStore((state) => state.loading);
  const fetch = useFundStore((state) => state.fetch);
  const addEntry = useFundStore((state) => state.addEntry);
  const removeEntry = useFundStore((state) => state.removeEntry);
  const [mode, setMode] = useState<FundEntryMode | null>(null);
  const [saving, setSaving] = useState(false);

  useFocusFetch(() => (loaded ? Promise.resolve() : fetch()), []);

  if (!fund) {
    return <NotFound loading={loading || !loaded} title="Không tìm thấy quỹ" />;
  }

  const hasTarget = fund.targetAmount > 0;
  const progress = fundProgress(fund);
  const perMonth = monthlyNeeded(fund);
  const months = monthsUntil(fund.targetDate);
  const icon = fund.icon as ComponentProps<typeof Ionicons>["name"];

  const submit = async (amount: number, note: string) => {
    try {
      setSaving(true);
      await addEntry(fund._id, amount, note);
      setMode(null);
      showSuccess(amount > 0 ? `Đã nạp ${formatMoney(amount)} đ` : `Đã rút ${formatMoney(-amount)} đ`);
    } catch (error) {
      showError(errorMessage(error, "Không thể cập nhật quỹ"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: fund.name,
          headerRight: () => (
            <HeaderTextButton title="Sửa" onPress={() => router.push({ pathname: "/funds/[id]/edit", params: { id: fund._id } })} />
          )
        }}
      />
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: fund.color }]}>
          <View style={styles.heroTop}>
            <View style={styles.heroIcon}>
              <Ionicons name={icon} size={22} color={colors.white} />
            </View>
            <Text style={styles.heroLabel}>Số dư quỹ</Text>
          </View>
          <MoneyText value={fund.balance} style={styles.heroValue} />
          {hasTarget ? (
            <>
              <ProgressBar progress={progress} color={colors.white} track="rgba(255,255,255,0.25)" height={10} />
              <Text style={styles.heroHint}>
                {Math.round(progress * 100)}% mục tiêu {formatMoney(fund.targetAmount)} đ
              </Text>
            </>
          ) : null}
        </View>

        <View style={styles.actions}>
          <Button title="Nạp vào" icon="add-circle" onPress={() => setMode("deposit")} style={styles.flexButton} />
          <Button
            title="Rút ra"
            icon="remove-circle"
            variant="secondary"
            disabled={fund.balance <= 0}
            onPress={() => setMode("withdraw")}
            style={styles.flexButton}
          />
        </View>

        {hasTarget ? (
          <ListGroup>
            <ListRow icon="flag" title="Còn thiếu" right={<MoneyText value={fundRemaining(fund)} style={styles.rowValue} />} />
            {fund.targetDate ? (
              <ListRow
                icon="calendar"
                iconColor={isOverdue(fund) ? colors.expense : colors.primary}
                iconBackground={isOverdue(fund) ? colors.expenseSoft : colors.primarySoft}
                title="Hạn mục tiêu"
                subtitle={isOverdue(fund) ? "Đã quá hạn" : months ? `Còn ${months} tháng` : undefined}
                right={<Text style={styles.rowText}>{formatDateVN(fund.targetDate)}</Text>}
              />
            ) : null}
            {perMonth ? (
              <ListRow
                icon="trending-up"
                iconColor={colors.income}
                iconBackground={colors.incomeSoft}
                title="Nên để dành mỗi tháng"
                right={<MoneyText value={perMonth} tone="income" style={styles.rowValue} />}
              />
            ) : null}
          </ListGroup>
        ) : null}

        {fund.note ? (
          <Card>
            <Text style={styles.note}>{fund.note}</Text>
          </Card>
        ) : null}

        <SectionHeader title="Lịch sử nạp / rút" />
        {fund.entries.length ? (
          <ListGroup>
            {fund.entries.map((entry) => {
              const deposit = entry.amount > 0;
              return (
                <ListRow
                  key={entry._id}
                  icon={deposit ? "arrow-down" : "arrow-up"}
                  iconColor={deposit ? colors.income : colors.expense}
                  iconBackground={deposit ? colors.incomeSoft : colors.expenseSoft}
                  title={deposit ? "Nạp vào" : "Rút ra"}
                  subtitle={[formatDateVN(entry.date), entry.note].filter(Boolean).join(" · ")}
                  right={<MoneyText value={entry.amount} tone={deposit ? "income" : "expense"} signed style={styles.rowValue} />}
                  onLongPress={() =>
                    showActionSheet("Lịch sử quỹ", [
                      {
                        label: "Xóa dòng này",
                        destructive: true,
                        onPress: () =>
                          confirmDestructive({
                            title: "Xóa lịch sử?",
                            message: `${deposit ? "Nạp" : "Rút"} ${formatMoney(Math.abs(entry.amount))} đ – số dư quỹ sẽ được tính lại.`,
                            onConfirm: () => {
                              removeEntry(fund._id, entry._id)
                                .then(() => showSuccess("Đã xóa"))
                                .catch((error) => showError(errorMessage(error, "Không thể xóa")));
                            }
                          })
                      }
                    ])
                  }
                />
              );
            })}
          </ListGroup>
        ) : (
          <Card>
            <EmptyState icon="time-outline" title="Chưa có giao dịch quỹ" description="Bấm Nạp vào để bắt đầu để dành." />
          </Card>
        )}
      </ScrollView>

      <FundEntrySheet
        fund={mode ? fund : null}
        initialMode={mode ?? "deposit"}
        submitting={saving}
        onConfirm={(amount, note) => void submit(amount, note)}
        onClose={() => setMode(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  flex: {
    backgroundColor: colors.background,
    flex: 1
  },
  content: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2
  },
  hero: {
    borderRadius: radius.xl,
    gap: spacing.md,
    padding: spacing.xl
  },
  heroTop: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  heroIcon: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 10,
    height: 36,
    justifyContent: "center",
    width: 36
  },
  heroLabel: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontWeight: "700"
  },
  heroValue: {
    color: colors.white,
    fontSize: 32,
    fontWeight: "800"
  },
  heroHint: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "600"
  },
  actions: {
    flexDirection: "row",
    gap: spacing.md
  },
  flexButton: {
    flex: 1
  },
  rowValue: {
    fontSize: 15
  },
  rowText: {
    color: colors.textSecondary,
    fontSize: 15
  },
  note: {
    color: colors.textSecondary,
    fontSize: 15
  }
});
