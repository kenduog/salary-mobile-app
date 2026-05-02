import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1, "Tên danh mục là bắt buộc"),
  type: z.enum(["income", "expense"])
});
