import { z } from "zod";

export const debtPersonSchema = z.object({
  name: z.string().min(1, "Ten nguoi la bat buoc")
});
