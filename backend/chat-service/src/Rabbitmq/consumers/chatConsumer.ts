import type { ConsumeMessage } from "amqplib";
import { getChannel } from "../../config/rabbitmq";
import { User } from "../../models/User";
import { UserUpdateMessage } from "../../types/rabbitmq";

const USER_UPDATE_QUEUE = "user_updates";
const USER_EXCHANGE = "user_events";

export async function setupUserConsumer(): Promise<void> {
  const channel = getChannel();

  if (!channel) {
    console.error("[Consumer] No RabbitMQ channel available");
    return;
  }

  try {
    await channel.assertExchange(USER_EXCHANGE, "topic", { durable: true });

    await channel.assertQueue(USER_UPDATE_QUEUE, { durable: true });

    await channel.bindQueue(USER_UPDATE_QUEUE, USER_EXCHANGE, "user.update");

    await channel.prefetch(1);

    await channel.consume(USER_UPDATE_QUEUE, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      try {
        const data: UserUpdateMessage = JSON.parse(msg.content.toString());
        console.log("[Consumer] Received USER update:", data);

        await handleUserFinished(data);

        channel.ack(msg);
        console.log("[Consumer] USER update processed successfully");
      } catch (error) {
        console.error("[Consumer] Error processing USER update:", error);
        channel.nack(msg, false, false);
      }
    });

    console.log("[Consumer] USER consumer setup complete");
    console.log("[Consumer] Listening on queues:", USER_UPDATE_QUEUE);
  } catch (error) {
    console.error("[Consumer] Failed to setup consumer:", error);
  }
}

async function handleUserFinished(data: UserUpdateMessage): Promise<void> {
  const { user_id, username, avatar, o_type} = data;

  if (o_type === "update")
  {
    await User.update(
      {
        username: username,
        avatar: avatar
      },
      {
        where: { user_id: user_id }
      }
    );
  }
  else if (o_type === "register")
  {
    await User.create({
      user_id: user_id,
      username: username,
      avatar: avatar
    });
  }
  else if (o_type === "delete")
  {
    await User.destroy({
      where: { user_id: user_id }
    });
  }

  console.log(`[Consumer] User ${user_id} saved: ${username}`);
}
