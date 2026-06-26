import { z } from "zod";

export const createConversationSchema = z.object({
  user1_id: z.number(),
  user2_id: z.number(),
}).refine((data) => data.user1_id !== data.user2_id, {
  message: "Users must be different",
});