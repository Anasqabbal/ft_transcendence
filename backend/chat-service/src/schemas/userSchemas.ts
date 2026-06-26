import { z } from "zod";

export const otherUserQuerySchema = z.object({
  me: z.string().regex(/^\d+$/)
});