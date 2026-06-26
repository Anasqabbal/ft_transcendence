const { z } = require('zod');

// Copying schemas for standalone testing
const UserDataSchema = z.object({
    user_id: z.number(),
    username: z.string(),
    avatar: z.string().nullable().optional(),
});

const BlockCheckSchema = z.object({
    blocked: z.number() // 0 or 1
});

const FriendshipStatusSchema = z.object({
    success: z.boolean(),
    isFriend: z.boolean()
});

const CheckRequestSchema = z.object({
    success: z.boolean(),
    hasPendingRequest: z.boolean()
});

const OtherUserSchema = z.object({
    success: z.boolean(),
    data: z.array(z.object({
        user_id: z.number(),
        username: z.string(),
        avatar: z.string().nullable().optional()
    }))
});

const PendingNotificationsSchema = z.object({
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

const AuthMeSchema = z.object({
    success: z.boolean(),
    user: z.object({
        user_id: z.number(),
        username: z.string(),
        avatar: z.string().nullable().optional()
    }).passthrough()
});

const UnreadCountsSchema = z.record(z.string().or(z.number()), z.number());

const ConversationSchema = z.object({
    id: z.number(),
    user1_id: z.number(),
    user2_id: z.number(),
});

const FriendsListSchema = z.object({
    data: z.array(UserDataSchema)
});

const MsgDataSchema = z.object({
    content: z.string(),
    room: z.string().optional(),
    conversation_id: z.number(),
    sender_id: z.number(),
    created_at: z.string(),
    isSeen: z.boolean().optional(),
});


// Test Scenarios
const tests = [
    // 1. BlockCheckSchema
    { name: "BlockCheck - Success", schema: BlockCheckSchema, payload: { blocked: 1 }, expect: true },
    { name: "BlockCheck - Edge Case (0)", schema: BlockCheckSchema, payload: { blocked: 0 }, expect: true },
    { name: "BlockCheck - Fail (invalid type)", schema: BlockCheckSchema, payload: { blocked: true }, expect: false },
    { name: "BlockCheck - Fail (missing field)", schema: BlockCheckSchema, payload: {}, expect: false },

    // 2. FriendshipStatusSchema
    { name: "FriendshipStatus - Success (true)", schema: FriendshipStatusSchema, payload: { success: true, isFriend: true }, expect: true },
    { name: "FriendshipStatus - Success (false)", schema: FriendshipStatusSchema, payload: { success: true, isFriend: false }, expect: true },
    { name: "FriendshipStatus - Fail (missing isFriend)", schema: FriendshipStatusSchema, payload: { success: true }, expect: false },
    { name: "FriendshipStatus - Fail (wrong type)", schema: FriendshipStatusSchema, payload: { success: true, isFriend: "yes" }, expect: false },

    // 3. CheckRequestSchema
    { name: "CheckRequest - Success", schema: CheckRequestSchema, payload: { success: true, hasPendingRequest: true }, expect: true },
    { name: "CheckRequest - Edge Case (false)", schema: CheckRequestSchema, payload: { success: false, hasPendingRequest: false }, expect: true },
    { name: "CheckRequest - Fail (extra/missing)", schema: CheckRequestSchema, payload: { success: true }, expect: false },

    // 4. OtherUserSchema
    { name: "OtherUser - Success", schema: OtherUserSchema, payload: { success: true, data: [{ user_id: 1, username: "test", avatar: "http://image.url" }] }, expect: true },
    { name: "OtherUser - Edge Case (empty list)", schema: OtherUserSchema, payload: { success: true, data: [] }, expect: true },
    { name: "OtherUser - Edge Case (no avatar)", schema: OtherUserSchema, payload: { success: true, data: [{ user_id: 1, username: "test" }] }, expect: true },
    { name: "OtherUser - Fail (wrong id type)", schema: OtherUserSchema, payload: { success: true, data: [{ user_id: "1", username: "test" }] }, expect: false },
    { name: "OtherUser - Fail (missing username)", schema: OtherUserSchema, payload: { success: true, data: [{ user_id: 1 }] }, expect: false },

    // 5. PendingNotificationsSchema
    { name: "PendingNotifications - Success", schema: PendingNotificationsSchema, payload: { success: true, data: [{ id: 1, type: "game_invite", from: 2, to: 3, fromUsername: "player2", createdAt: "2023-01-01T00:00:00.000Z" }] }, expect: true },
    { name: "PendingNotifications - Edge Case (empty)", schema: PendingNotificationsSchema, payload: { success: true, data: [] }, expect: true },
    { name: "PendingNotifications - Fail (missing timestamp)", schema: PendingNotificationsSchema, payload: { success: true, data: [{ id: 1, type: "game_invite", from: 2, to: 3, fromUsername: "player2" }] }, expect: false },

    // 6. AuthMeSchema
    { name: "AuthMe - Success", schema: AuthMeSchema, payload: { success: true, user: { user_id: 1, username: "test", avatar: null, extra_field: "should_pass_due_to_passthrough" } }, expect: true },
    { name: "AuthMe - Fail (missing user_id)", schema: AuthMeSchema, payload: { success: true, user: { username: "test" } }, expect: false },

    // 7. UnreadCountsSchema
    { name: "UnreadCounts - Success", schema: UnreadCountsSchema, payload: { "1": 5, "2": 0 }, expect: true },
    { name: "UnreadCounts - Fail (invalid count)", schema: UnreadCountsSchema, payload: { "1": "5" }, expect: false },

    // 8. ConversationSchema
    { name: "Conversation - Success", schema: ConversationSchema, payload: { id: 1, user1_id: 2, user2_id: 3 }, expect: true },
    { name: "Conversation - Fail (missing user)", schema: ConversationSchema, payload: { id: 1, user1_id: 2 }, expect: false },

    // 9. FriendsListSchema
    { name: "FriendsList - Success", schema: FriendsListSchema, payload: { data: [{ user_id: 1, username: "friend" }] }, expect: true },
    { name: "FriendsList - Edge Case (empty data)", schema: FriendsListSchema, payload: { data: [] }, expect: true },
    { name: "FriendsList - Fail (missing data wrapper)", schema: FriendsListSchema, payload: [{ user_id: 1, username: "friend" }], expect: false },

    // 10. MsgDataSchema
    { name: "MsgData - Success (with room)", schema: MsgDataSchema, payload: { content: "hello", room: "room1", conversation_id: 1, sender_id: 2, created_at: "now" }, expect: true },
    { name: "MsgData - Success (without room - HTTP)", schema: MsgDataSchema, payload: { content: "hello", conversation_id: 1, sender_id: 2, created_at: "now" }, expect: true },
    { name: "MsgData - Fail (missing content)", schema: MsgDataSchema, payload: { conversation_id: 1, sender_id: 2, created_at: "now" }, expect: false }
];

let passed = 0;
let failed = 0;

for (const t of tests) {
    const result = t.schema.safeParse(t.payload);
    if (result.success === t.expect) {
        console.log(`✅ [PASS] ${t.name}`);
        passed++;
    } else {
        console.log(`❌ [FAIL] ${t.name}`);
        console.log(`   Expected: ${t.expect}, Got: ${result.success}`);
        if (!result.success) {
            console.log(`   Errors: ${JSON.stringify(result.error.flatten().fieldErrors)}`);
        }
        failed++;
    }
}

console.log(`\n--- Test Summary ---`);
console.log(`Total: ${tests.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed > 0) process.exit(1);
