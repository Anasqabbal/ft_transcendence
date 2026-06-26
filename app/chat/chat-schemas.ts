// Chat WebSocket schemas — frontend validation for data received FROM the backend.
// Backend already validates inbound messages; this protects the frontend from
// unexpected or malformed server payloads.
import { z } from "zod";

// current_user event
export const UserDataSchema = z.object({
    user_id: z.number(),
    username: z.string(),
    avatar: z.string().nullable().optional(),
});

// receive_message event
export const MsgDataSchema = z.object({
    content: z.string(),
    room: z.string().optional(),
    conversation_id: z.number(),
    sender_id: z.number(),
    created_at: z.string(),
    isSeen: z.boolean().optional(),
});

// typing event
export const TypeDataSchema = z.object({
    room: z.string(),
    conversation_id: z.number(),
    sender_id: z.number(),
    other_user_id: z.number(),
    checker: z.boolean(),
});

// messages_seen event
export const TypeDataSeenSchema = z.object({
    conversation_id: z.number(),
    other_user_id: z.number(),
});

// user_blocked / user_unblocked events
export const BlockEventSchema = z.object({
    blocker_id: z.number(),
    blocked_id: z.number(),
});

export type UserData = z.infer<typeof UserDataSchema>;
export type MsgData = z.infer<typeof MsgDataSchema>;
export type TypeData = z.infer<typeof TypeDataSchema>;
export type TypeDataSeen = z.infer<typeof TypeDataSeenSchema>;
export type BlockEvent = z.infer<typeof BlockEventSchema>;

// --- HTTP API Schemas ---
// GET /message/unread-counts
export const UnreadCountsSchema = z.record(z.string().or(z.number()), z.number());

// POST /conversation 
export const ConversationSchema = z.object({
    id: z.number(),
    user1_id: z.number(),
    user2_id: z.number(),
});

// GET /friendship/friends
export const FriendsListSchema = z.object({
    data: z.array(UserDataSchema)
});

// GET /blockCheck
export const BlockCheckSchema = z.object({
    blocked: z.number() // 0 or 1
});

// GET /friendship/status
export const FriendshipStatusSchema = z.object({
    success: z.boolean(),
    isFriend: z.boolean()
});

// GET /notifications/check-request
export const CheckRequestSchema = z.object({
    success: z.boolean(),
    hasPendingRequest: z.boolean()
});

// GET /otherUser
export const OtherUserSchema = z.object({
    success: z.boolean(),
    data: z.array(z.object({
        user_id: z.number(),
        username: z.string(),
        avatar: z.string().nullable().optional()
    }))
});

// GET /notifications/pending
export const PendingNotificationsSchema = z.object({
    success: z.boolean(),
    data: z.array(z.object({
        id: z.number(),
        type: z.string(),
        from: z.number(),
        to: z.number(),
        fromUsername: z.string(),
        createdAt: z.string()
    }))
});

// GET /me
export const AuthMeSchema = z.object({
    success: z.boolean(),
    user: z.object({
        user_id: z.number(),
        username: z.string(),
        avatar: z.string().nullable().optional()
    }).passthrough()
});
