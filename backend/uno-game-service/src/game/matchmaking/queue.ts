import { Server, Socket } from "socket.io";

export type QueuedPlayer = {
  userId: number;
  socketId: string;
  userName: string;
  avatar: string | null;
  map: number;
};

export const queues: Record<number, QueuedPlayer[]> = {
  2: [],
  3: [],
  4: [],
};

export function removeFromAllQueues(userId: number) {
  for (const queue of Object.values(queues)) {
    for (let i = queue.length - 1; i >= 0; --i) {
      if (queue[i].userId === userId) queue.splice(i, 1);
    }
  }
}

export function removeSocketFromQueues(socketId: string) {
  for (const queue of Object.values(queues)) {
    for (let i = queue.length - 1; i >= 0; --i) {
      if (queue[i].socketId === socketId) queue.splice(i, 1);
    }
  }
}

export function findSocketByUserId(io: Server, userId: number): Socket | null {
  for (const [, socket] of io.sockets.sockets) {
    if (socket.data.user?.id === userId) return socket;
  }
  return null;
}

