import {
    ServerPlayer,
    ServerGameState,
} from "../tools/types";
import { Server } from "socket.io";
import { QueuedPlayer } from "./queue";
import { clearTurnTimer } from "../tools/turntimer";
export interface GameRoom {
    id: string;
    players: ServerPlayer[];
    gamestate: ServerGameState | null;
    turnTimer?: NodeJS.Timeout;
    turnStartedAt?: number;
    createdAt:Date | null;
    turnCountdown?: ReturnType<typeof setInterval>;

  }

  export const rooms = new Map<string, GameRoom>();



  export function getRoomByUserId(userId: number): GameRoom | null {
    return [...rooms.values()].find(room =>
      room.players.some(p => p.userId === userId && !p.permanentlyDisconnected)
    ) ?? null;
  }

  export function deleteRoom(roomId: string) {
    const room = rooms.get(roomId);
    if (room) {
      clearTurnTimer(room);
    }
    rooms.delete(roomId);
  }


export function createRoomFromPlayers(io: Server, queuedPlayers: QueuedPlayer[]): GameRoom {
  const roomId = `room-${crypto.randomUUID()}`;
  const players: ServerPlayer[] = queuedPlayers.map((qp, index) => ({
    userId: qp.userId,
    socketId: qp.socketId,
    userName: qp.userName,
    avatar: qp.avatar,
    hand: [],
    mustCallUno: false,
    connected: true,
    index,
    permanentlyDisconnected: false,
    map: qp.map,
    isPlaying: true,
  }));

  const room: GameRoom = {
    id: roomId,
    players,
    gamestate: null,
    createdAt: null,
  };

  rooms.set(roomId, room);

  for (const player of players) {
    const socket = io.sockets.sockets.get(player.socketId!);
    if (!socket) continue;
    socket.join(roomId);
    socket.data.roomId = roomId;
  }

  return room;
}