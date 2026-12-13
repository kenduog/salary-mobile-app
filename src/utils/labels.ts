import { CategoryType, DebtRole } from "../types";

export const categoryTypeLabel: Record<CategoryType, string> = {
  income: "Thu",
  expense: "Chi"
};

export const categoryTypeDescription: Record<CategoryType, string> = {
  income: "Khoản tiền vào",
  expense: "Khoản tiền ra"
};

export const debtRoleLabel: Record<DebtRole, string> = {
  debtor: "Người khác nợ bạn",
  creditor: "Bạn nợ người khác"
};

export const debtRoleShortLabel: Record<DebtRole, string> = {
  debtor: "Cho vay",
  creditor: "Đi vay"
};
