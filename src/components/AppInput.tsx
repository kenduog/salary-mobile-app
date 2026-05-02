import { forwardRef, useEffect, useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { colors } from "../constants/colors";

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
}

export const AppInput = forwardRef<TextInput, AppInputProps>(function AppInput(
  { label, error, style, value, onChangeText, ...props },
  ref
) {
  const [innerValue, setInnerValue] = useState(String(value ?? ""));

  useEffect(() => {
    const nextValue = String(value ?? "");
    if (nextValue !== innerValue) {
      setInnerValue(nextValue);
    }
  }, [innerValue, value]);

  const handleChangeText = (text: string) => {
    setInnerValue(text);
    onChangeText?.(text);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        autoCapitalize={props.autoCapitalize ?? "sentences"}
        placeholderTextColor={colors.muted}
        textAlignVertical={props.multiline ? "top" : "center"}
        value={innerValue}
        onChangeText={handleChangeText}
        style={[styles.input, props.multiline && styles.multiline, style]}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    gap: 8
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600"
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: "top"
  },
  error: {
    color: colors.danger,
    fontSize: 13
  }
});
