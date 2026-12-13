import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { colors, spacing } from "../theme";
import { EmptyState } from "./ui/EmptyState";
import { ErrorBanner } from "./ui/ErrorBanner";
import { LoadingView } from "./ui/LoadingView";
import { Button } from "./ui/Button";

interface NotFoundProps {
  loading: boolean;
  error?: string | null;
  title: string;
  onRetry?: () => void;
}

/** Trạng thái khi chưa tìm thấy bản ghi: đang tải / lỗi / không tồn tại. */
export function NotFound({ loading, error, title, onRetry }: NotFoundProps) {
  if (loading) {
    return <LoadingView fill />;
  }
  return (
    <View style={styles.container}>
      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}
      <EmptyState icon="search-outline" title={title} description="Có thể bản ghi đã bị xóa hoặc chưa được tải." />
      <Button title="Quay lại" variant="secondary" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    gap: spacing.lg,
    padding: spacing.lg
  }
});
