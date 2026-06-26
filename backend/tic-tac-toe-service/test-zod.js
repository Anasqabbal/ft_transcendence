/**
 * Zod Validation Test Suite — tic-tac-toe-service
 * Tests normal and edge cases for GamePayloadSchema and PlayerSchema.
 * Runs inside the container: node test-zod.js
 */

const { z } = require('zod');

// ─── Schema (copy from src/schemas.ts) ────────────────────────────────────────
const PlayerSchema = z.object({
    playerName: z.string(),
    playerId: z.string(),
    playerStatus: z.enum(["idle", "online", "offline", "AlreadyInGame", "AlreadyInQueue"]),
    color: z.string(),
    symbol: z.string(),
    gamesWon: z.number(),
    gamesLost: z.number(),
    gamesTied: z.number(),
    gamesPlayed: z.number(),
    ItsMyturn: z.boolean().optional(),
    level: z.number().optional(),
    points: z.number().optional(),
    winRate: z.number().optional(),
    rank: z.number().optional(),
    imgUrl: z.string().nullable().optional(),
});

const GamePayloadSchema = z.object({
    type: z.enum([
        "idle", "waiting", "game_start", "opponent_disconnected",
        "opponent_back", "make_move", "gameDone", "give_up",
        "search_canceled", "AlreadyInQueue", "AlreadyInGame", "check_status"
    ]),
    Player: PlayerSchema.optional(),
    Oponent: PlayerSchema.nullable().optional(),
    roomId: z.string().optional(),
    board: z.array(z.string().nullable()).optional(),
    index: z.number().optional(),
    winner: z.enum(["X", "O", "Draw"]).nullable().optional(),
    turn: z.enum(["X", "O"]).optional(),
    gameState: z.boolean().optional(),
    message: z.string().optional(),
});

// ─── Test harness ─────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results = [];

function test(name, fn) {
    try {
        fn();
        console.log(`  ✅  ${name}`);
        results.push({ name, ok: true });
        passed++;
    } catch (e) {
        console.log(`  ❌  ${name}`);
        console.log(`      → ${e.message}`);
        results.push({ name, ok: false, error: e.message });
        failed++;
    }
}

function expect(val) {
    return {
        toBe(expected) {
            if (val !== expected) throw new Error(`Expected ${JSON.stringify(expected)}, got ${JSON.stringify(val)}`);
        },
        toBeTrue() { if (val !== true) throw new Error(`Expected true, got ${val}`); },
        toBeFalse() { if (val !== false) throw new Error(`Expected false, got ${val}`); },
    };
}

// ─── Tests ────────────────────────────────────────────────────────────────────

const validPlayer = {
    playerName: "Alice",
    playerId: "user-001",
    playerStatus: "online",
    color: "green",
    symbol: "X",
    gamesWon: 5,
    gamesLost: 2,
    gamesTied: 1,
    gamesPlayed: 8,
    ItsMyturn: true,
};

console.log('\n══════════════════════════════════════════');
console.log('  TTT Zod Validation Tests');
console.log('══════════════════════════════════════════\n');

console.log('▸ NORMAL CASES — inbound events (client → server)\n');

test('join_game valid payload parses successfully', () => {
    const payload = { type: 'waiting', Player: validPlayer, roomId: 'room-1' };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('make_move valid payload with board and index', () => {
    const payload = {
        type: 'make_move',
        Player: validPlayer,
        roomId: 'room-1',
        index: 4,
        board: [null, null, null, null, null, null, null, null, null],
    };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('game_start full payload parses (all optional fields present)', () => {
    const payload = {
        type: 'game_start',
        Player: validPlayer,
        Oponent: { ...validPlayer, playerName: 'Bob', playerId: 'user-002', symbol: 'O', ItsMyturn: false },
        roomId: 'room-42',
        board: Array(9).fill(null),
        gameState: true,
        turn: 'X',
        winner: null,
        message: 'Game started',
    };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('search_canceled with no body except type is valid (message is optional)', () => {
    const payload = { type: 'search_canceled' };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('opponent_disconnected with no message field (message is optional)', () => {
    const payload = { type: 'opponent_disconnected', Player: validPlayer, gameState: false };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('gameDone payload with winner', () => {
    const payload = { type: 'gameDone', Player: validPlayer, winner: 'X', gameState: false };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('AlreadyInQueue parses correctly', () => {
    const payload = { type: 'AlreadyInQueue', Player: validPlayer };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('board filled with null (not undefined) is valid', () => {
    const payload = { type: 'make_move', Player: validPlayer, board: Array(9).fill(null), index: 0 };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeTrue();
});

test('opponent_back plain string validates via z.string()', () => {
    const raw = 'Opponent is back!';
    const r = z.string().safeParse(raw);
    expect(r.success).toBeTrue();
});

test('PlayerSchema valid player', () => {
    const r = PlayerSchema.safeParse(validPlayer);
    expect(r.success).toBeTrue();
});

console.log('\n▸ EDGE CASES — malformed/invalid payloads (should be REJECTED)\n');

test('missing type field is rejected', () => {
    const payload = { Player: validPlayer, roomId: 'room-1' };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeFalse();
});

test('invalid type value is rejected', () => {
    const payload = { type: 'hack_server', Player: validPlayer };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeFalse();
});

test('type is a number instead of string is rejected', () => {
    const payload = { type: 99, Player: validPlayer };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeFalse();
});

test('board with undefined values is rejected (must be null or string)', () => {
    const payload = { type: 'make_move', board: Array(9).fill(undefined) };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeFalse();
});

test('index as string instead of number is rejected', () => {
    const payload = { type: 'make_move', Player: validPlayer, index: 'four' };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeFalse();
});

test('winner is invalid enum value is rejected', () => {
    const payload = { type: 'gameDone', winner: 'Y' };
    const r = GamePayloadSchema.safeParse(payload);
    expect(r.success).toBeFalse();
});

test('playerStatus invalid enum is rejected', () => {
    const badPlayer = { ...validPlayer, playerStatus: 'hacker' };
    const r = PlayerSchema.safeParse(badPlayer);
    expect(r.success).toBeFalse();
});

test('gamesWon as string instead of number is rejected', () => {
    const badPlayer = { ...validPlayer, gamesWon: 'five' };
    const r = PlayerSchema.safeParse(badPlayer);
    expect(r.success).toBeFalse();
});

test('null payload is rejected', () => {
    const r = GamePayloadSchema.safeParse(null);
    expect(r.success).toBeFalse();
});

test('undefined payload is rejected', () => {
    const r = GamePayloadSchema.safeParse(undefined);
    expect(r.success).toBeFalse();
});

test('empty object payload is rejected (missing required "type")', () => {
    const r = GamePayloadSchema.safeParse({});
    expect(r.success).toBeFalse();
});

test('crafted injection string in playerId still parses (Zod only validates shape)', () => {
    const injectedPlayer = { ...validPlayer, playerId: "'; DROP TABLE users; --" };
    const r = PlayerSchema.safeParse(injectedPlayer);
    // Zod validates TYPE (string), not content. Auth layer overwrites playerId anyway.
    expect(r.success).toBeTrue();
});

// ─── Summary ──────────────────────────────────────────────────────────────────
console.log('\n══════════════════════════════════════════');
console.log(`  Results: ${passed} passed, ${failed} failed`);
console.log('══════════════════════════════════════════\n');

if (failed > 0) {
    console.log('FAILED TESTS:');
    results.filter(r => !r.ok).forEach(r => console.log(`  - ${r.name}: ${r.error}`));
    process.exit(1);
} else {
    console.log('All tests passed! ✅');
    process.exit(0);
}
