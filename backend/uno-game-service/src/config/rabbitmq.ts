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


    connection.on("error", (err) => {
    });

    connection.on("close", () => {
      channel = null;
      connection = null;
      setTimeout(() => connectRabbitMQ(0), 5000);
    });

    return channel;
  } catch (error) {
    if (retries >= MAX_RETRIES) {
      return null;
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
    return connectRabbitMQ(retries + 1);
  }
}

export function getChannel(): Channel | null {
  return channel;
}
