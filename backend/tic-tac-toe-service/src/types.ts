
export type { PlayerType as playerPros, GamePayload as gamePros } from "./schemas";

export interface gameHistoryProps {
    roomId: string;
    playerId: string;
    opponentId: string;
    board: (string | null)[];
    gameIndex: number;
    winner: 'playerid' | 'opponentid' | 'Draw';
    gameState: "finished" | "ongoing" | "canceled";
    timeStamp: string;
}
