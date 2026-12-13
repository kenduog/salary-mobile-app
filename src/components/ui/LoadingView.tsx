import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "../../theme";

export function LoadingView({ fill }: { fill?: boolean }) {
  return (
    <View style={[styles.container, fill && styles.fill]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: 32
  },
  fill: {
    flex: 1
  }
});
