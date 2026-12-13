import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

import { colors, radius } from "../../theme";
import { hapticSelection } from "../../utils/haptics";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  activeColor?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedControl<T extends string>({ options, value, onChange, style }: SegmentedControlProps<T>) {
  return (
    <View style={[styles.track, style]} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) {
                hapticSelection();
                onChange(option.value);
              }
            }}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text
              numberOfLines={1}
              style={[styles.label, active && { color: option.activeColor ?? colors.text }]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: "#E7EBF0",
    borderRadius: radius.md,
    flexDirection: "row",
    padding: 3
  },
  segment: {
    alignItems: "center",
    borderRadius: radius.md - 2,
    flex: 1,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: 6
  },
  segmentActive: {
    backgroundColor: colors.surface,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1
  },
  label: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700"
  }
});
