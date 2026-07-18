import { TextInputProps } from "react-native";

import { formatMoney } from "../utils/money";
import { AppInput } from "./AppInput";

interface MoneyInputProps extends Omit<TextInputProps, "value" | "onChangeText"> {
  label: string;
  error?: string;
  value: string;
  onChangeText: (raw: string) => void;
}

export function MoneyInput({ value, onChangeText, ...props }: MoneyInputProps) {
  const raw = (value ?? "").replace(/\D/g, "");
  const display = raw ? formatMoney(Number(raw)) : "";

  const handleChangeText = (text: string) => {
    onChangeText(text.replace(/\D/g, ""));
  };

  return (
    <AppInput
      {...props}
      keyboardType="numeric"
      value={display}
      onChangeText={handleChangeText}
    />
  );
}
