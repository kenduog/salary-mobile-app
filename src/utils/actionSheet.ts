import { ActionSheetIOS, Platform } from "react-native";
import { create } from "zustand";

export interface SheetAction {
  label: string;
  destructive?: boolean;
  onPress: () => void;
}

interface ActionSheetState {
  title: string;
  message?: string;
  actions: SheetAction[] | null;
  open: (title: string, actions: SheetAction[], message?: string) => void;
  close: () => void;
}

/** Trạng thái cho menu tự vẽ (web & Android). iOS native dùng ActionSheetIOS. */
export const useActionSheetStore = create<ActionSheetState>((set) => ({
  title: "",
  actions: null,
  open: (title, actions, message) => set({ title, actions, message }),
  close: () => set({ actions: null })
}));

export function showActionSheet(title: string, actions: SheetAction[], message?: string) {
  if (Platform.OS === "ios") {
    const destructiveIndex = actions.findIndex((action) => action.destructive);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title,
        message,
        options: [...actions.map((action) => action.label), "Hủy"],
        cancelButtonIndex: actions.length,
        destructiveButtonIndex: destructiveIndex >= 0 ? destructiveIndex : undefined
      },
      (index) => {
        if (index < actions.length) {
          actions[index].onPress();
        }
      }
    );
    return;
  }
  useActionSheetStore.getState().open(title, actions, message);
}
