import type { ConsumeMessage } from "amqplib";
import { getChannel } from "../config/rabbitmq";
import { User } from "../models/User";
import { Game } from "../models/Game";
import type { GameUpdateMessage } from "../types/rabbitmq";

const GAME_UPDATE_QUEUE = "game_updates";
const GAME_EXCHANGE = "game_events";

export async function setupGameConsumer(): Promise<void> {
  const channel = getChannel();

  if (!channel) {
    console.error("[Consumer] No RabbitMQ channel available");
    return;
  }

  try {
    await channel.assertExchange(GAME_EXCHANGE, "topic", { durable: true });

    await channel.assertQueue(GAME_UPDATE_QUEUE, { durable: true });

    await channel.bindQueue(GAME_UPDATE_QUEUE, GAME_EXCHANGE, "game.finished");

    await channel.prefetch(1);

    await channel.consume(GAME_UPDATE_QUEUE, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const data: GameUpdateMessage = JSON.parse(msg.content.toString());

        await handleGameFinished(data);

        channel.ack(msg);
        console.log("[Consumer] Game update processed successfully");
      } catch (error) {
        console.error("[Consumer] Error processing game update:", error);
        channel.nack(msg, false, true);
      }
    });

    console.log("[Consumer] Game consumer setup complete");
    console.log("[Consumer] Listening on queues:", GAME_UPDATE_QUEUE);
  } catch (error) {
    console.error("[Consumer] Failed to setup consumer:", error);
  }
}

async function handleGameFinished(data: GameUpdateMessage): Promise<void> {
  const { game_id, winner_id, player_ids, game_type , date} = data;

  const loser_ids = player_ids.filter((id) => id !== winner_id);

  await Game.create({
    player1_id: loser_ids[0],
    player2_id: loser_ids[1] || null,
    player3_id: loser_ids[2] || null,
    game_type,
    winner_id,
    current_players: player_ids.length,
    created_at: date,
  });

  await updatePlayerXP(winner_id, 5, true, game_type);

  for (const loserId of loser_ids) {
    await updatePlayerXP(loserId, -5, false, game_type);
  }
}

async function updatePlayerXP(userId: number, xpChange: number, isWin: boolean, gameT: string): Promise<void> {
  const user = await User.findByPk(userId);
  if (!user) {
    console.error(`[Consumer] User ${userId} not found`);
    return;
  }
  let currentXP = 0;
  let currentLevel = 0;
  if (gameT === "uno") {
    currentXP = user.points || 0;
    currentLevel = user.level || 0;
  }
  else if (gameT === "tic-tac-toe") {
    currentXP = user.t_points || 0;
    currentLevel = user.t_level || 0;
  }

  currentXP += xpChange;

  if (currentXP < 0) {
    if (currentLevel > 0) {
      currentLevel -= 1;
      currentXP = 20;
    } else
      currentXP = 0;
  }

  if (currentXP >= 25) {
    currentLevel += 1;
    currentXP = 0;
  }

  if (gameT === "uno") {
    await User.update(
      {
        points: currentXP,
        level: currentLevel,
        wins: isWin ? (user.wins || 0) + 1 : user.wins,
        loses: !isWin ? (user.loses || 0) + 1 : user.loses,
      },
      { where: { user_id: userId } }
    );
  } else if (gameT === "tic-tac-toe") {
    await User.update(
      {
        t_points: currentXP,
        t_level: currentLevel,
        t_wins: isWin ? (user.t_wins || 0) + 1 : user.t_wins,
        t_loses: !isWin ? (user.t_loses || 0) + 1 : user.t_loses,
      },
      { where: { user_id: userId } }
    );
  }
}
