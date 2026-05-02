import { z } from "zod";

import { toISODate } from "../utils/date";

export const debtSchema = z.object({
  personId: z.string().min(1, "Vui lòng chọn người"),
  role: z.enum(["debtor", "creditor"]),
  amount: z.coerce.number().positive("Số tiền phải lớn hơn 0"),
  debtDate: z.string().min(1, "Vui lòng chọn ngày").refine((value) => Boolean(toISODate(value)), {
    message: "Vui lòng chọn ngày hợp lệ"
  }),
  note: z.string().optional()
});
