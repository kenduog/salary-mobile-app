import { PropsWithChildren, ReactNode } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, font, spacing } from "../../theme";

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

/** Tiêu đề lớn kiểu iOS cho các tab. */
export function ScreenHeader({ title, subtitle, right }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.headerText}>
        <Text style={font.largeTitle} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
}

interface ScreenProps extends ScreenHeaderProps {
  refreshing?: boolean;
  onRefresh?: () => void;
}

/** Khung màn hình tab: safe area trên, tiêu đề lớn, kéo để tải lại. */
export function Screen({ title, subtitle, right, refreshing = false, onRefresh, children }: PropsWithChildren<ScreenProps>) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        ) : undefined
      }
    >
      <ScreenHeader title={title} subtitle={subtitle} right={right} />
      {children}
    </ScrollView>
  );
}

export const screenStyles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xxl * 2,
    paddingHorizontal: spacing.lg
  }
});

const styles = StyleSheet.create({
  flex: {
    backgroundColor: colors.background,
    flex: 1
  },
  content: screenStyles.content,
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs
  },
  headerText: {
    flex: 1,
    gap: 2
  },
  subtitle: {
    ...font.callout,
    color: colors.muted
  },
  headerRight: {
    flexDirection: "row",
    gap: spacing.sm
  }
});
