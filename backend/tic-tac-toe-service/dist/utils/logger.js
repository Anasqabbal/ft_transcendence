"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const rabbitmq_1 = require("../config/rabbitmq");
const os_1 = __importDefault(require("os"));
const SERVICE_NAME = "tic-tac-toe-service";
exports.logger = {
    log: (level, message, details) => {
        const channel = (0, rabbitmq_1.getChannel)();
        const timestamp = new Date().toISOString();
        const logEntry = {
            service: SERVICE_NAME,
            environment: process.env.NODE_ENV || "production",
            hostname: os_1.default.hostname(),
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
            channel.sendToQueue("application_logs", Buffer.from(JSON.stringify(logEntry)), { persistent: true });
        }
        catch (error) {
            console.error("[Logger] Failed to send log to RabbitMQ", error);
        }
    },
    info: (msg, details) => exports.logger.log("info", msg, details),
    error: (msg, details) => exports.logger.log("error", msg, details),
    warn: (msg, details) => exports.logger.log("warn", msg, details),
    debug: (msg, details) => exports.logger.log("debug", msg, details),
};
//# sourceMappingURL=logger.js.map