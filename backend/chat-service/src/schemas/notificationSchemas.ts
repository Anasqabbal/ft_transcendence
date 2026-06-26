import { z } from "zod";

export const pendingNotificationsSchema = z.object({
  userId: z.string().regex(/^\d+$/),
});

export const notificationIdParamsSchema = z.object({
  id: z.string().regex(/^\d+$/),
});

export const checkRequestSchema = z.object({
  fromUserId: z.string().regex(/^\d+$/),
  toUserId: z.string().regex(/^\d+$/),
});