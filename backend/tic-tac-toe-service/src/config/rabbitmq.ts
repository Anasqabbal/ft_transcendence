import amqplib from "amqplib";
import type { Channel } from "amqplib";

let connection: amqplib.ChannelModel | null = null;
let channel: Channel | null = null;

const RABBITMQ_URL = process.env.AMQL_URL!;
const GAME_EXCHANGE = "game_events";
const MAX_RETRIES = 5;

export async function connectRabbitMQ(retries = 0): Promise<Channel | null> {
  try {
    connection = await amqplib.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertExchange(GAME_EXCHANGE, "topic", { durable: true });

    await channel.assertQueue("application_logs", { durable: true });

    console.log("[RabbitMQ] Publisher connected successfully");

    connection.on("error", (err) => {
      console.error("[RabbitMQ] Connection error:", err);
    });

    connection.on("close", () => {
      console.log("[RabbitMQ] Connection closed, reconnecting...");
      channel = null;
      connection = null;
      setTimeout(() => connectRabbitMQ(0), 5000);
    });

    return channel;
  } catch (error) {
    if (retries >= MAX_RETRIES) {
      console.error(`[RabbitMQ] Failed after ${MAX_RETRIES} attempts. Giving up.`);
      return null;
    }
    console.error(`[RabbitMQ] Attempt ${retries + 1}/${MAX_RETRIES}:`, (error as Error).message);
    await new Promise((resolve) => setTimeout(resolve, 5000));
    return connectRabbitMQ(retries + 1);
  }
}

export function getChannel(): Channel | null {
  return channel;
}
