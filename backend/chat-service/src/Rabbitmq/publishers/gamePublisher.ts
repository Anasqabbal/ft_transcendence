import { getChannel } from "../../config/rabbitmq";

const GAME_EXCHANGE = "game_events";

export async function publishGameInviteAccepted(player1: number, player2: number) {
  const channel = getChannel();

  if (!channel) {
    console.error("[GamePublisher] No RabbitMQ channel");
    return;
  }

  try {
    await channel.assertExchange(GAME_EXCHANGE, "topic", { durable: true });

    const message = {
      player1,
      player2
    };

    channel.publish(
      GAME_EXCHANGE,
      "game.invite.accepted",
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );

    console.log("[GamePublisher] Event published:", message);

  } catch (error) {
    console.error("[GamePublisher] Failed:", error);
  }
}