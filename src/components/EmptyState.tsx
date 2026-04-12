import { StyleSheet, Text, View } from "react-native";

import { colors } from "../constants/colors";

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    padding: 24
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700"
  },
  description: {
    color: colors.muted,
    fontSize: 14,
    textAlign: "center"
  }
});
