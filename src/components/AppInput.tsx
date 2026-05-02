import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { findNodeHandle, StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { colors } from "../constants/colors";
import { useKeyboardAwareInput } from "./KeyboardAwareScrollView";

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
}

export const AppInput = forwardRef<TextInput, AppInputProps>(function AppInput(
  { label, error, style, value, onChangeText, onFocus, autoCapitalize, multiline, ...props },
  ref
) {
  const inputRef = useRef<TextInput | null>(null);
  const scrollToInput = useKeyboardAwareInput();
  const [innerValue, setInnerValue] = useState(String(value ?? ""));

  const setInputRef = useCallback(
    (node: TextInput | null) => {
      inputRef.current = node;

      if (typeof ref === "function") {
        ref(node);
        return;
      }

      if (ref) {
        ref.current = node;
      }
    },
    [ref]
  );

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

  const handleFocus: NonNullable<TextInputProps["onFocus"]> = (event) => {
    onFocus?.(event);
    scrollToInput(findNodeHandle(inputRef.current));
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...props}
        ref={setInputRef}
        autoCapitalize={autoCapitalize ?? "sentences"}
        multiline={multiline}
        onFocus={handleFocus}
        placeholderTextColor={colors.muted}
        textAlignVertical={multiline ? "top" : "center"}
        value={innerValue}
        onChangeText={handleChangeText}
        style={[styles.input, multiline && styles.multiline, style]}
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
