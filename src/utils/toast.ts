import { Alert } from "react-native";

export function showSuccess(message: string, title = "Thanh cong") {
  Alert.alert(title, message);
}

export function showError(message: string, title = "Co loi xay ra") {
  Alert.alert(title, message);
}
