import { z } from "zod";

export const createMessageSchema = z.object({
  conversation_id: z.number(),
  sender_id: z.number(),
  content: z.string().min(1),
});

export const unreadCountsQuerySchema = z.object({
  userId: z.string().regex(/^\d+$/),
});

export const getMessagesParamsSchema = z.object({
  conversationId: z.string().regex(/^\d+$/),
});