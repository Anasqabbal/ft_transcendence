import { getChannel } from "../config/rabbitmq";

const GAME_EXCHANGE = "user_events";

interface UserFinishedPayload {
  type: "User_register";
  user_id: number;
  username: string;
  avatar: string;
  o_type: string;
}

export async function publishUserFinished(
  userId: number,
  userName: string,
  Avatar: string,
  oType: string
): Promise<void> {
  const channel = getChannel();

  if (!channel) {
    console.error("[Publisher] No RabbitMQ channel available. Message not sent.");
    return;
  }

  const message: UserFinishedPayload = {
    type: "User_register",
    user_id: userId,
    username: userName,
    avatar: Avatar,
    o_type: oType

  };

  try {
    channel.publish(
      GAME_EXCHANGE,
      "user.update",   // routing key (must match user-service binding)
      Buffer.from(JSON.stringify(message)),
      { persistent: true } // survive RabbitMQ restart
    );

    console.log(`[Publisher] User finished published: ${userId}, username: ${userName}`);
  } catch (error) {
    console.error("[Publisher] Failed to publish message:", error);
  }
}