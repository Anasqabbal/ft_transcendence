import { getChannel } from "../config/rabbitmq";
import os from "os";

type LogLevel = "info" | "error" | "warn" | "debug";

const SERVICE_NAME = "tic-tac-toe-service";

export const logger = {
  log: (level: LogLevel, message: string, details?: any) => {
    const channel = getChannel();
    const timestamp = new Date().toISOString();

    const logEntry = {
      service: SERVICE_NAME,
      environment: process.env.NODE_ENV || "production",
      hostname: os.hostname(),
      timestamp,
      level,
      message,
      details: details || null,
    };

    const consoleFn = level === "error" ? "error" : level === "warn" ? "warn" : "log";
    console[consoleFn](`[${SERVICE_NAME}] [${level.toUpperCase()}] ${message}`, details || "");

    if (!channel) {
      return;
    }

    try {
      channel.sendToQueue(
        "application_logs",
        Buffer.from(JSON.stringify(logEntry)),
        { persistent: true }
      );
    } catch (error) {
      console.error("[Logger] Failed to send log to RabbitMQ", error);
    }
  },

  info: (msg: string, details?: any) => logger.log("info", msg, details),
  error: (msg: string, details?: any) => logger.log("error", msg, details),
  warn: (msg: string, details?: any) => logger.log("warn", msg, details),
  debug: (msg: string, details?: any) => logger.log("debug", msg, details),
};
