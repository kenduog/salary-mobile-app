import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "../../theme";
import { useActionSheetStore } from "../../utils/actionSheet";
import { Sheet } from "./Sheet";

/** Menu thao tác dạng bottom sheet cho web/Android (iOS dùng ActionSheet gốc). */
export function ActionSheetHost() {
  const title = useActionSheetStore((state) => state.title);
  const message = useActionSheetStore((state) => state.message);
  const actions = useActionSheetStore((state) => state.actions);
  const close = useActionSheetStore((state) => state.close);

  return (
    <Sheet visible={Boolean(actions)} title={title} subtitle={message} onClose={close}>
      <View style={styles.group}>
        {(actions ?? []).map((action, index) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            onPress={() => {
              close();
              action.onPress();
            }}
            style={({ pressed }) => [styles.item, index > 0 && styles.divider, pressed && styles.pressed]}
          >
            <Text style={[styles.label, action.destructive && styles.destructive]}>{action.label}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={close}
        style={({ pressed }) => [styles.group, styles.item, styles.cancel, pressed && styles.pressed]}
      >
        <Text style={[styles.label, styles.cancelText]}>Hủy</Text>
      </Pressable>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  group: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: "hidden"
  },
  item: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54
  },
  divider: {
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth
  },
  pressed: {
    backgroundColor: colors.surfaceMuted
  },
  label: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: "600"
  },
  destructive: {
    color: colors.danger
  },
  cancel: {
    marginBottom: spacing.sm
  },
  cancelText: {
    fontWeight: "700"
  }
});
