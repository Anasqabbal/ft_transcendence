import { z } from "zod";

export const blockSchema = z.object({
  blocker_id: z.number(),
  blocked_id: z.number(),
}).refine((data) => data.blocker_id !== data.blocked_id, {
  message: "Cannot block yourself",
});

export const blockCheckSchema = z.object({
  blocker_id: z.string().regex(/^\d+$/),
  blocked_id: z.string().regex(/^\d+$/),
});

export const deleteBlockSchema = z.object({
  blocker_id: z.number(),
  blocked_id: z.number(),
});