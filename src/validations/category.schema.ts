import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(1, "Ten danh muc la bat buoc"),
  type: z.enum(["income", "expense"])
});
