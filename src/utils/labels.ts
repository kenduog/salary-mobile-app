import { CategoryType, DebtRole } from "../types";

export const categoryTypeLabel: Record<CategoryType, string> = {
  income: "Thu",
  expense: "Chi"
};

export const categoryTypeDescription: Record<CategoryType, string> = {
  income: "Tiền vào",
  expense: "Tiền ra"
};

export const debtRoleLabel: Record<DebtRole, string> = {
  debtor: "Người khác nợ bạn",
  creditor: "Bạn nợ người khác"
};
