import { z } from 'zod';

export const CardSchema = z.object({
  color: z.enum(['red', 'blue', 'green', 'yellow', 'wild']),
  type: z.enum(['number', 'skip', 'reverse', 'draw2', 'wild', 'wild_draw4']),
  value: z.number().int().min(0).max(9).optional(),
});

export const PublicPlayerSchema = z.object({
    UserName: z.string(),
    userId: z.number().int(),
    socketId: z.string().nullable(),
    avatar: z.string().nullable(),
    handCount: z.number().int().min(0),
    mustCallUno: z.boolean(),
    permanentlyDisconnected: z.boolean(),
  });
  
  export const ClientMeSchema = z.object({
    playerIndex: z.number().int(),
    hand: z.array(CardSchema),
    map: z.number().int().min(1).max(4),
  });
  
  export const ClientGameStateSchema = z.object({
    currentPlayerIndex: z.number().int(),
    direction: z.union([z.literal(1), z.literal(-1)]),
    currentColor: z.enum(["red", "blue", "green", "yellow", "wild"]),
    discardTop: CardSchema,
    deckCount: z.number().int().min(0),
    winnerIndex: z.number().int().nullable(),
    turnCounter: z.number().int(),
    players: z.array(PublicPlayerSchema),
    me: ClientMeSchema,
    pendingWild: z.object({
      playerIndex: z.number().int(),
      card: CardSchema,
    }).nullable(),
  });
  
  export type Card = z.infer<typeof CardSchema>;
  export type PublicPlayer = z.infer<typeof PublicPlayerSchema>;
  export type ClientMe = z.infer<typeof ClientMeSchema>;
  export type ClientGameState = z.infer<typeof ClientGameStateSchema>;