import { z } from "zod";

export const debtSchema = z.object({
  personId: z.string().min(1, "Vui long chon nguoi"),
  role: z.enum(["debtor", "creditor"]),
  amount: z.coerce.number().positive("So tien phai lon hon 0"),
  debtDate: z.string().min(1, "Vui long nhap ngay"),
  note: z.string().optional()
});
