import { getChannel } from "./rabbitmq";

const GAME_EXCHANGE = "game_events";

interface GameFinishedPayload {
  type: "game_finished";
  game_id: number;
  winner_id: number;
  player_ids: number[];
  game_type: "uno";
  timestamp: string;
}

export async function publishGameFinished(
  gameId: number,
  winnerId: number,
  playerIds: number[]
): Promise<void> {
  const channel = getChannel();

  if (!channel) {
    return;
  }

  const message: GameFinishedPayload = {
    type: "game_finished",
    game_id: gameId,
    winner_id: winnerId,
    player_ids: playerIds,
    game_type: "uno",
    timestamp: new Date().toISOString(),

  };

  try {
    channel.publish(
      GAME_EXCHANGE,
      "game.finished",  
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );

  } catch (error) {
    return;
  }
}