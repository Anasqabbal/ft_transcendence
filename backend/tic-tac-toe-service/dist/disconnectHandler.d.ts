import { playerPros } from './types';
import { Socket } from "socket.io";
import { GameServer } from "./server";
export declare function handlePlayerDisconnectAndAwardWin(disconnectedPlayer: playerPros, opponent: playerPros, roomId: string, opponentSessionId: string, socket: Socket, gameServer: GameServer): void;
//# sourceMappingURL=disconnectHandler.d.ts.map