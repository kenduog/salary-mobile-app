import { createContext, ReactNode, useCallback, useContext, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ScrollViewProps,
  StyleSheet
} from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";

const KeyboardAwareInputContext = createContext<(target: number | null) => void>(() => {});

interface KeyboardAwareScrollViewProps extends ScrollViewProps {
  children: ReactNode;
  keyboardVerticalOffset?: number;
}

export function KeyboardAwareScrollView({
  children,
  contentContainerStyle,
  keyboardVerticalOffset,
  ...props
}: KeyboardAwareScrollViewProps) {
  const scrollRef = useRef<ScrollView>(null);
  const headerHeight = useHeaderHeight();

  const scrollToInput = useCallback((target: number | null) => {
    if (!target) {
      return;
    }

    const scroll = () => {
      const responder = scrollRef.current?.getScrollResponder?.();
      responder?.scrollResponderScrollNativeHandleToKeyboard?.(target, 120, true);
    };

    requestAnimationFrame(scroll);
    setTimeout(scroll, 260);
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={keyboardVerticalOffset ?? headerHeight}
      style={styles.flex}
    >
      <KeyboardAwareInputContext.Provider value={scrollToInput}>
        <ScrollView
          ref={scrollRef}
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={[styles.contentPadding, contentContainerStyle]}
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
  },
  contentPadding: {
    paddingBottom: 120
  }
});
