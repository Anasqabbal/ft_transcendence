import { z } from "zod";

export const friendsQuerySchema = z.object({
  userId: z.string().regex(/^\d+$/),
});

export const friendshipStatusSchema = z.object({
  userId: z.string().regex(/^\d+$/),
  friendId: z.string().regex(/^\d+$/),
});

export const addFriendSchema = z.object({
  userId: z.number(),
  friendId: z.number(),
}).refine((data) => data.userId !== data.friendId, {
  message: "userId and friendId cannot be the same",
});

export const removeFriendSchema = z.object({
  userId: z.number(),
  friendId: z.number(),
});