import { z } from "zod";

import { toISODate } from "../utils/date";
import { parseMoney } from "../utils/money";

const MAX_AMOUNT = 1_000_000_000_000;

const amountField = z
  .string()
  .refine((value) => parseMoney(value) > 0, { message: "Số tiền phải lớn hơn 0" })
  .refine((value) => parseMoney(value) < MAX_AMOUNT, { message: "Số tiền quá lớn" });

const dateField = z
  .string()
  .min(1, "Vui lòng chọn ngày")
  .refine((value) => Boolean(toISODate(value)), { message: "Ngày không hợp lệ" });

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  date: dateField,
  categoryId: z.string().min(1, "Vui lòng chọn danh mục"),
  amount: amountField,
  note: z.string().max(500, "Ghi chú tối đa 500 ký tự")
});
export type TransactionFormValues = z.infer<typeof transactionSchema>;

export const debtSchema = z.object({
  personId: z.string().min(1, "Vui lòng chọn người"),
  role: z.enum(["debtor", "creditor"]),
  amount: amountField,
  debtDate: dateField,
  note: z.string().max(500, "Ghi chú tối đa 500 ký tự")
});
export type DebtFormValues = z.infer<typeof debtSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Tên danh mục là bắt buộc").max(60, "Tên tối đa 60 ký tự"),
  type: z.enum(["income", "expense"])
});
export type CategoryFormValues = z.infer<typeof categorySchema>;

export const debtPersonSchema = z.object({
  name: z.string().trim().min(1, "Tên người là bắt buộc").max(60, "Tên tối đa 60 ký tự")
});
export type DebtPersonFormValues = z.infer<typeof debtPersonSchema>;
