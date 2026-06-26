import { z } from "zod";

export const PlayerSchema = z.object({
    playerName: z.string().optional(),
    playerId: z.union([z.string(), z.number()]).transform(val => String(val)).optional(),
    playerStatus: z.enum(["idle", "online", "offline", "AlreadyInGame", "AlreadyInQueue"]).optional(),
    color: z.string().optional(),
    symbol: z.string().optional(),
    gamesWon: z.number().optional(),
    gamesLost: z.number().optional(),
    gamesTied: z.number().optional(),
    gamesPlayed: z.number().optional(),
    ItsMyturn: z.boolean().optional(),
    level: z.number().optional(),
    points: z.number().optional(),
    winRate: z.number().optional(),
    rank: z.number().optional(),
    imgUrl: z.string().nullable().optional(),
});

export const GamePayloadSchema = z.object({
    type: z.enum([
        "idle",
        "waiting",
        "game_start",
        "opponent_disconnected",
        "opponent_back",
        "make_move",
        "gameDone",
        "give_up",
        "search_canceled",
        "AlreadyInQueue",
        "AlreadyInGame",
        "check_status",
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

export type PlayerProps = z.infer<typeof PlayerSchema>;
export type GamePayload = z.infer<typeof GamePayloadSchema>;
