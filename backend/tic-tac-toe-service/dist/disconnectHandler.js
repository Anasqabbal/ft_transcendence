"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlePlayerDisconnectAndAwardWin = handlePlayerDisconnectAndAwardWin;
const gamePublisher_1 = require("./config/gamePublisher");
function handlePlayerDisconnectAndAwardWin(disconnectedPlayer, opponent, roomId, opponentSessionId, socket, gameServer) {
    if (!disconnectedPlayer || !opponent)
        return;
    disconnectedPlayer.gamesPlayed = (disconnectedPlayer.gamesPlayed || 0) + 1;
    opponent.gamesPlayed = (opponent.gamesPlayed || 0) + 1;
    opponent.gamesWon = (opponent.gamesWon || 0) + 1;
    disconnectedPlayer.gamesLost = (disconnectedPlayer.gamesLost || 0) + 1;
    disconnectedPlayer.playerStatus = "idle";
    opponent.playerStatus = "idle";
    gameServer.SetUsersProps(disconnectedPlayer.playerId, disconnectedPlayer);
    gameServer.SetUsersProps(opponent.playerId, opponent);
    (0, gamePublisher_1.publishGameFinished)(Number(roomId), Number(opponent.playerId), [Number(opponent.playerId), Number(disconnectedPlayer.playerId)]);
    socket.to(opponentSessionId).emit("opponent_disconnected", {
        type: 'gameDone',
        roomId: roomId,
        message: "Your opponent disconnected. You win!",
        winner: opponent.symbol,
        Player: opponent,
        Oponent: disconnectedPlayer,
        gameState: false
    });
    gameServer.DeleteRoom(disconnectedPlayer.playerId);
    gameServer.DeleteRoom(opponent.playerId);
    gameServer.DeleteGame(roomId);
}
//# sourceMappingURL=disconnectHandler.js.map