import { z } from "zod";

export const debtPersonSchema = z.object({
  name: z.string().min(1, "Tên người là bắt buộc")
});
