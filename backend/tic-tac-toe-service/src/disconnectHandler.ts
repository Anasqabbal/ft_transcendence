import { publishGameFinished } from "./config/gamePublisher";
import { playerPros } from './types';
import { Socket } from "socket.io";
import { GameServer } from "./server";

export function handlePlayerDisconnectAndAwardWin(
    disconnectedPlayer: playerPros,
    opponent: playerPros,
    roomId: string,
    opponentSessionId: string,
    socket: Socket,
    gameServer: GameServer
) {
    if (!disconnectedPlayer || !opponent) return;

    disconnectedPlayer.gamesPlayed = (disconnectedPlayer.gamesPlayed || 0) + 1;
    opponent.gamesPlayed = (opponent.gamesPlayed || 0) + 1;

    opponent.gamesWon = (opponent.gamesWon || 0) + 1;
    disconnectedPlayer.gamesLost = (disconnectedPlayer.gamesLost || 0) + 1;

    disconnectedPlayer.playerStatus = "idle";
    opponent.playerStatus = "idle";

    gameServer.SetUsersProps(disconnectedPlayer.playerId!, disconnectedPlayer);
    gameServer.SetUsersProps(opponent.playerId!, opponent);

    publishGameFinished(
        Number(roomId),
        Number(opponent.playerId),
        [Number(opponent.playerId), Number(disconnectedPlayer.playerId)]
    );

    socket.to(opponentSessionId).emit("opponent_disconnected", {
        type: 'gameDone',
        roomId: roomId,
        message: "Your opponent disconnected. You win!",
        winner: opponent.symbol as 'X' | 'O',
        Player: opponent,
        Oponent: disconnectedPlayer,
        gameState: false
    });

    gameServer.DeleteRoom(disconnectedPlayer.playerId!);
    gameServer.DeleteRoom(opponent.playerId!);
    gameServer.DeleteGame(roomId);
}
