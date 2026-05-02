import { z } from "zod";

import { toISODate } from "../utils/date";

export const transactionSchema = z.object({
  date: z.string().min(1, "Vui lòng chọn ngày").refine((value) => Boolean(toISODate(value)), {
    message: "Vui lòng chọn ngày hợp lệ"
  }),
  categoryId: z.string().min(1, "Vui lòng chọn danh mục"),
  amount: z.coerce.number().positive("Số tiền phải lớn hơn 0"),
  note: z.string().optional()
});
