import { z } from 'zod';

export const CardSchema = z.object({
  color: z.enum(['red', 'blue', 'green', 'yellow', 'wild']),
  type: z.enum(['number', 'skip', 'reverse', 'draw2', 'wild', 'wild_draw4']),
  value: z.number().int().min(0).max(9).optional(),
});

export const UnoGameConfigSchema = z.object({
  gameType: z.enum(['online', 'offline']),
  players: z.number().int().refine((val) => [2,3, 4].includes(val), {
    message: 'Players must be either 2 or 4',
  }),
  map: z.number().int().min(1).max(4),
});

export const PlayCardPayloadSchema = z.object({
  card: CardSchema,
  index: z.number().int().min(0),
});

export const ChooseColorPayloadSchema = z.object({
  color: z.enum(['red', 'blue', 'green', 'yellow', 'wild']),
});

export type Card = z.infer<typeof CardSchema>;
export type UnoGameConfig = z.infer<typeof UnoGameConfigSchema>;
export type PlayCardPayload = z.infer<typeof PlayCardPayloadSchema>;
export type ChooseColorPayload = z.infer<typeof ChooseColorPayloadSchema>;
