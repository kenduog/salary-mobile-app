import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";
import { formatCompactMoney } from "../utils/money";

export interface BarGroup {
  key: string;
  label: string;
  income: number;
  expense: number;
}

interface GroupedBarChartProps {
  data: BarGroup[];
  selectedKey?: string;
  onSelect?: (key: string) => void;
}

const PLOT_HEIGHT = 180;
const GROUP_WIDTH = 52;
const GRID_LINES = 4;

export function GroupedBarChart({ data, selectedKey, onSelect }: GroupedBarChartProps) {
  const maxValue = Math.max(
    1,
    ...data.map((group) => Math.max(group.income, group.expense))
  );

  const gridValues = Array.from({ length: GRID_LINES + 1 }, (_, index) => {
    const ratio = 1 - index / GRID_LINES;
    return Math.round(maxValue * ratio);
  });

  return (
    <View style={styles.container}>
      <View style={styles.axisColumn}>
        {gridValues.map((value, index) => (
          <Text key={`axis-${index}`} style={styles.axisLabel} numberOfLines={1}>
            {formatCompactMoney(value)}
          </Text>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        <View>
          <View style={styles.plot}>
            {gridValues.map((_, index) => (
              <View
                key={`grid-${index}`}
                style={[styles.gridLine, { top: (index / GRID_LINES) * PLOT_HEIGHT }]}
              />
            ))}

            {data.map((group) => {
              const isSelected = group.key === selectedKey;
              const incomeHeight = (group.income / maxValue) * PLOT_HEIGHT;
              const expenseHeight = (group.expense / maxValue) * PLOT_HEIGHT;

              return (
                <Pressable
                  key={group.key}
                  style={[styles.group, isSelected && styles.groupSelected]}
                  onPress={() => onSelect?.(group.key)}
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
    gap: 8
  },
  axisColumn: {
    height: PLOT_HEIGHT,
    justifyContent: "space-between",
    width: 40
  },
  axisLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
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
    height: 1,
    left: 0,
    position: "absolute",
    right: 0
  },
  group: {
    alignItems: "center",
    borderRadius: 8,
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
    gap: 4,
    justifyContent: "center"
  },
  bar: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    width: 14
  },
  labelRow: {
    flexDirection: "row"
  },
  groupLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    paddingTop: 8,
    textAlign: "center",
    width: GROUP_WIDTH
  },
  groupLabelSelected: {
    color: colors.primary
  }
});
