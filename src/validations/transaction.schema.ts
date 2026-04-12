import { z } from "zod";

export const transactionSchema = z.object({
  date: z.string().min(1, "Vui long nhap ngay"),
  categoryId: z.string().min(1, "Vui long chon danh muc"),
  amount: z.coerce.number().positive("So tien phai lon hon 0"),
  note: z.string().optional()
});
