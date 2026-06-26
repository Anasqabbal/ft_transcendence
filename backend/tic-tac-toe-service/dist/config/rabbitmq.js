"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRabbitMQ = connectRabbitMQ;
exports.getChannel = getChannel;
const amqplib_1 = __importDefault(require("amqplib"));
let connection = null;
let channel = null;
const RABBITMQ_URL = process.env.AMQL_URL;
const GAME_EXCHANGE = "game_events";
const MAX_RETRIES = 5;
async function connectRabbitMQ(retries = 0) {
    try {
        connection = await amqplib_1.default.connect(RABBITMQ_URL);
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
    }
    catch (error) {
        if (retries >= MAX_RETRIES) {
            console.error(`[RabbitMQ] Failed after ${MAX_RETRIES} attempts. Giving up.`);
            return null;
        }
        console.error(`[RabbitMQ] Attempt ${retries + 1}/${MAX_RETRIES}:`, error.message);
        await new Promise((resolve) => setTimeout(resolve, 5000));
        return connectRabbitMQ(retries + 1);
    }
}
function getChannel() {
    return channel;
}
//# sourceMappingURL=rabbitmq.js.map