"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishGameFinished = publishGameFinished;
const rabbitmq_1 = require("./rabbitmq");
const GAME_EXCHANGE = "game_events";
async function publishGameFinished(gameId, winnerId, playerIds) {
    const channel = (0, rabbitmq_1.getChannel)();
    if (!channel) {
        console.error("[Publisher] No RabbitMQ channel available. Message not sent.");
        return;
    }
    const message = {
        type: "game_finished",
        game_id: gameId,
        winner_id: winnerId,
        player_ids: playerIds,
        game_type: "tic-tac-toe",
        timestamp: new Date().toISOString(),
    };
    try {
        channel.publish(GAME_EXCHANGE, "game.finished", // routing key (must match user-service binding)
        Buffer.from(JSON.stringify(message)), { persistent: true } // survive RabbitMQ restart
        );
        console.log(`[Publisher] Game finished published: ${gameId}, Winner: ${winnerId}`);
    }
    catch (error) {
        console.error("[Publisher] Failed to publish message:", error);
    }
}
//# sourceMappingURL=gamePublisher.js.map