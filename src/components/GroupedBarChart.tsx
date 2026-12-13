import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { colors, radius } from "../theme";
import { hapticSelection } from "../utils/haptics";
import { formatCompactMoney } from "../utils/money";

export interface BarGroup {
  key: string;
  label: string;
  income: number;
  expense: number;
}

interface GroupedBarChartProps {
  data: BarGroup[];
  selectedKey?: string | null;
  onSelect?: (key: string) => void;
}

const PLOT_HEIGHT = 170;
const GROUP_WIDTH = 46;
const GRID_LINES = 4;

export function GroupedBarChart({ data, selectedKey, onSelect }: GroupedBarChartProps) {
  const scrollRef = useRef<ScrollView>(null);
  const maxValue = Math.max(1, ...data.map((group) => Math.max(group.income, group.expense)));
  const gridValues = Array.from({ length: GRID_LINES + 1 }, (_, index) => maxValue * (1 - index / GRID_LINES));

  // Cuộn tới cột đang chọn (vd. tháng hiện tại ở cuối năm).
  const selectedIndex = data.findIndex((group) => group.key === selectedKey);
  useEffect(() => {
    if (selectedIndex > 3) {
      const timer = setTimeout(() => {
        scrollRef.current?.scrollTo({ x: (selectedIndex - 3) * GROUP_WIDTH, animated: false });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedIndex, data.length]);

  return (
    <View style={styles.container}>
      <View style={styles.axisColumn}>
        {gridValues.map((value, index) => (
          <Text key={`axis-${index}`} style={styles.axisLabel} numberOfLines={1}>
            {formatCompactMoney(Math.round(value))}
          </Text>
        ))}
      </View>

      <ScrollView ref={scrollRef} horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        <View>
          <View style={styles.plot}>
            {gridValues.map((_, index) => (
              <View key={`grid-${index}`} style={[styles.gridLine, { top: (index / GRID_LINES) * PLOT_HEIGHT }]} />
            ))}
            {data.map((group) => {
              const selected = group.key === selectedKey;
              const incomeHeight = (group.income / maxValue) * PLOT_HEIGHT;
              const expenseHeight = (group.expense / maxValue) * PLOT_HEIGHT;
              return (
                <Pressable
                  key={group.key}
                  accessibilityRole="button"
                  accessibilityLabel={`${group.label}: thu ${group.income}, chi ${group.expense}`}
                  onPress={() => {
                    hapticSelection();
                    onSelect?.(group.key);
                  }}
                  style={[styles.group, selected && styles.groupSelected]}
                >
                  <View style={styles.bars}>
                    <View
                      style={[styles.bar, { backgroundColor: colors.income, height: Math.max(incomeHeight, group.income > 0 ? 3 : 0) }]}
                    />
                    <View
                      style={[styles.bar, { backgroundColor: colors.expense, height: Math.max(expenseHeight, group.expense > 0 ? 3 : 0) }]}
                    />
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.labelRow}>
            {data.map((group) => (
              <Text
                key={`label-${group.key}`}
                style={[styles.groupLabel, group.key === selectedKey && styles.groupLabelSelected]}
                numberOfLines={1}
              >
                {group.label}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 6
  },
  axisColumn: {
    height: PLOT_HEIGHT + 6,
    justifyContent: "space-between",
    marginTop: -6,
    width: 40
  },
  axisLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "600",
    textAlign: "right"
  },
  scroll: {
    flex: 1
  },
  plot: {
    flexDirection: "row",
    height: PLOT_HEIGHT
  },
  gridLine: {
    backgroundColor: colors.border,
    height: StyleSheet.hairlineWidth,
    left: 0,
    position: "absolute",
    right: 0
  },
  group: {
    alignItems: "center",
    borderRadius: radius.sm,
    height: PLOT_HEIGHT,
    justifyContent: "flex-end",
    width: GROUP_WIDTH
  },
  groupSelected: {
    backgroundColor: colors.primarySoft
  },
  bars: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 3
  },
  bar: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    width: 12
  },
  labelRow: {
    flexDirection: "row"
  },
  groupLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    paddingTop: 6,
    textAlign: "center",
    width: GROUP_WIDTH
  },
  groupLabelSelected: {
    color: colors.primary
  }
});
