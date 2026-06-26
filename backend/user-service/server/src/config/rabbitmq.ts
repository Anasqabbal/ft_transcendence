import amqplib from "amqplib";
import type { Channel } from "amqplib";

let connection: amqplib.ChannelModel | null = null;
let channel: Channel | null = null;

const RABBITMQ_URL = process.env.AMQL_URL!;

export async function connectRabbitMQ(): Promise<Channel> {
  try {
    connection = await amqplib.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    console.log("[RabbitMQ] Connected successfully");

    await channel.assertQueue("application_logs", { durable: true });

    connection.on("error", (err) => {
      console.error("[RabbitMQ] Connection error:", err);
    });

    connection.on("close", () => {
      console.log("[RabbitMQ] Connection closed, reconnecting...");
      setTimeout(connectRabbitMQ, 5000);
    });

    return channel;
  } catch (error) {
    console.error("[RabbitMQ] Failed to connect:", error);
    console.log("[RabbitMQ] Retrying in 5 seconds...");
    await new Promise((resolve) => setTimeout(resolve, 5000));
    return connectRabbitMQ();
  }
}

export function getChannel(): Channel | null {
  return channel;
}

export async function closeRabbitMQ(): Promise<void> {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
    console.log("[RabbitMQ] Connection closed");
  } catch (error) {
    console.error("[RabbitMQ] Error closing connection:", error);
  }
}
