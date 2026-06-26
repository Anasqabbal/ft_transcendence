import { getChannel } from "./rabbitmq";

const GAME_EXCHANGE = "game_events";

interface GameFinishedPayload {
  type: "game_finished";
  game_id: number;
  winner_id: number;
  player_ids: number[];
  game_type: "tic-tac-toe";
  timestamp: string;
}

export async function publishGameFinished(
  gameId: number,
  winnerId: number,
  playerIds: number[]
): Promise<void> {
  const channel = getChannel();

  if (!channel) {
    console.error("[Publisher] No RabbitMQ channel available. Message not sent.");
    return;
  }

  const message: GameFinishedPayload = {
    type: "game_finished",
    game_id: gameId,
    winner_id: winnerId,
    player_ids: playerIds,
    game_type: "tic-tac-toe",
    timestamp: new Date().toISOString(),
  };

  try {
    channel.publish(
      GAME_EXCHANGE,
      "game.finished",   // routing key (must match user-service binding)
      Buffer.from(JSON.stringify(message)),
      { persistent: true } // survive RabbitMQ restart
    );

    console.log(`[Publisher] Game finished published: ${gameId}, Winner: ${winnerId}`);
  } catch (error) {
    console.error("[Publisher] Failed to publish message:", error);
  }
}