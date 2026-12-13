import { Platform, TextStyle, ViewStyle } from "react-native";

export const colors = {
  background: "#F2F4F7",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  text: "#0F172A",
  textSecondary: "#334155",
  muted: "#64748B",
  placeholder: "#94A3B8",
  primary: "#0F766E",
  primaryPressed: "#115E59",
  primarySoft: "#CCFBF1",
  income: "#16A34A",
  incomeSoft: "#DCFCE7",
  expense: "#DC2626",
  expenseSoft: "#FEE2E2",
  warning: "#D97706",
  warningSoft: "#FEF3C7",
  danger: "#DC2626",
  dangerSoft: "#FEE2E2",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",
  overlay: "rgba(15, 23, 42, 0.45)",
  white: "#FFFFFF"
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999
} as const;

export const font = {
  largeTitle: { fontSize: 30, fontWeight: "800", color: colors.text, letterSpacing: -0.4 },
  title: { fontSize: 20, fontWeight: "800", color: colors.text },
  headline: { fontSize: 16, fontWeight: "700", color: colors.text },
  body: { fontSize: 15, fontWeight: "500", color: colors.text },
  callout: { fontSize: 14, fontWeight: "500", color: colors.textSecondary },
  caption: { fontSize: 12, fontWeight: "600", color: colors.muted },
  label: { fontSize: 13, fontWeight: "700", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.4 }
} satisfies Record<string, TextStyle>;

export const shadow: ViewStyle = Platform.select({
  ios: {
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12
  },
  default: { elevation: 1 }
}) as ViewStyle;

export const hitSlop = { top: 10, bottom: 10, left: 10, right: 10 };
