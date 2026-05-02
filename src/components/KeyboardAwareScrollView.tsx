import { createContext, ReactNode, useCallback, useContext, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ScrollViewProps,
  StyleSheet
} from "react-native";

const KeyboardAwareInputContext = createContext<(target: number | null) => void>(() => {});

interface KeyboardAwareScrollViewProps extends ScrollViewProps {
  children: ReactNode;
  keyboardVerticalOffset?: number;
}

export function KeyboardAwareScrollView({
  children,
  contentContainerStyle,
  keyboardVerticalOffset = 88,
  ...props
}: KeyboardAwareScrollViewProps) {
  const scrollRef = useRef<ScrollView>(null);

  const scrollToInput = useCallback((target: number | null) => {
    if (!target) {
      return;
    }

    const scroll = () => {
      const responder = scrollRef.current?.getScrollResponder?.();
      responder?.scrollResponderScrollNativeHandleToKeyboard?.(target, 96, true);
    };

    requestAnimationFrame(scroll);
    setTimeout(scroll, 260);
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={keyboardVerticalOffset}
      style={styles.flex}
    >
      <KeyboardAwareInputContext.Provider value={scrollToInput}>
        <ScrollView
          ref={scrollRef}
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={contentContainerStyle}
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          {...props}
        >
          {children}
        </ScrollView>
      </KeyboardAwareInputContext.Provider>
    </KeyboardAvoidingView>
  );
}

export function useKeyboardAwareInput() {
  return useContext(KeyboardAwareInputContext);
}

const styles = StyleSheet.create({
  flex: {
    flex: 1
  }
});
