import { Alert, Platform } from "react-native";
import { create } from "zustand";

import { showActionSheet } from "./actionSheet";
import { hapticError, hapticSuccess, hapticWarning } from "./haptics";

export interface ToastMessage {
  id: number;
  message: string;
  tone: "success" | "error";
}

interface ToastState {
  current: ToastMessage | null;
  show: (message: string, tone: ToastMessage["tone"]) => void;
  hide: () => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set) => ({
  current: null,
  show: (message, tone) => {
    counter += 1;
    set({ current: { id: counter, message, tone } });
  },
  hide: () => set({ current: null })
}));

/** Thông báo thành công dạng toast nhẹ (không chặn thao tác như Alert). */
export function showSuccess(message: string) {
  hapticSuccess();
  useToastStore.getState().show(message, "success");
}

/** Lỗi vẫn dùng Alert để người dùng chắc chắn đọc được. */
export function showError(message: string, title = "Có lỗi xảy ra") {
  hapticError();
  if (Platform.OS === "web") {
    // Alert.alert không hoạt động trên web → hiện toast lỗi.
    useToastStore.getState().show(message, "error");
    return;
  }
  Alert.alert(title, message);
}

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function confirmDestructive(options: {
  title: string;
  message: string;
  confirmText?: string;
  onConfirm: () => void;
}) {
  hapticWarning();
  if (Platform.OS === "web") {
    showActionSheet(
      options.title,
      [{ label: options.confirmText ?? "Xóa", destructive: true, onPress: options.onConfirm }],
      options.message
    );
    return;
  }
  Alert.alert(options.title, options.message, [
    { text: "Hủy", style: "cancel" },
    { text: options.confirmText ?? "Xóa", style: "destructive", onPress: options.onConfirm }
  ]);
}
