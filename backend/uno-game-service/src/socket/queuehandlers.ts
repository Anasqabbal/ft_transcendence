import { Server, Socket } from "socket.io";
import { removeFromAllQueues, queues, removeSocketFromQueues } from "../game/matchmaking/queue";

import { createRoom, startGame } from "../game/engine";
import { GameRoom, rooms } from "../game/matchmaking/room";
import { UnoGameConfigSchema } from "./schemas";

interface userdata {
  id: number;
  username: string;
  avatar: string | null;
}
export function startCountdown(io: Server, room: GameRoom) {
  let count = 5;
  const interval = setInterval(() => {
    io.to(room.id).emit("queue:matched", count);
    if (--count < 0) {
      clearInterval(interval);
      startGame(io, room);
    }
  }, 1000);
}

function isUserInAnyQueue(userId: number): boolean {

  return Object.values(queues).some(queue =>
    queue.some(p => p.userId === userId)
  );
}

function isUserAlreadyPlaying(userId: number): boolean {
  return [...rooms.values()].some(room =>
    room.players.some(p => p.userId === userId && !p.permanentlyDisconnected)
  );
}

export default function registerQueueHandlers(socket: Socket, io: Server) {
  socket.on("queue:join", (data: unknown) => {
    const result = UnoGameConfigSchema.safeParse(data);
    if (!result.success)
    {
      console.log(`[INVALID CONFIG] Socket ${socket.id} sent invalid config:`, result.error.flatten());
      return;
    }
    const gameconfig = result.data;
    if (!gameconfig || gameconfig.gameType !== "online") {
      console.log(`[INVALID CONFIG] Socket ${socket.id} sent invalid config`);
      return;
    }

    const user:userdata = socket.data.user;

    console.log(`\n========== QUEUE JOIN REQUEST ==========`);
    console.log(`User: ${user.username} (ID: ${user.id})`);
    console.log(`Socket: ${socket.id}`);
    console.log(`Players: ${gameconfig.players}`);
    console.log(`[QUEUE STATE BEFORE]`, Object.entries(queues).map(([size, q]) =>
      `${size}p: ${q.length} players [${q.map(p => `${p.userName}(${p.userId})`).join(", ")}]`
    ).join(" | "));

    const alreadyInQueue = isUserInAnyQueue(user.id);
    const alreadyPlaying = isUserAlreadyPlaying(user.id);
    console.log(`[DUPLICATE CHECK] User ${user.id} already in queue: ${alreadyInQueue}`);

 if (alreadyPlaying)
    {
      console.log("checking for a player");
      console.log(`[REJECTED] User ${user.username} (ID: ${user.id}) is already playing`);
      console.log(`[EMITTING] queue:alreadyPlaying to socket ${socket.id}`);
      socket.emit("queue:alreadyPlaying");
      console.log(`========================================\n`);
      return;
    }

    if (alreadyInQueue) {
      console.log(`[REJECTED] User ${user.username} (ID: ${user.id}) is already in a queue`);
      console.log(`[EMITTING] queue:alreadyInQueue to socket ${socket.id}`);
      socket.emit("queue:alreadyInQueue");
      console.log(`========================================\n`);
      return;
    }

    const queue = queues[gameconfig.players];

    console.log(`[CLEANUP] Removing stale entries for socket ${socket.id}`);
    removeSocketFromQueues(socket.id);

    console.log(`[ADDING] Adding user ${user.username} (ID: ${user.id}) to ${gameconfig.players}p queue`);
    queue.push({
      userId: user.id,
      socketId: socket.id,
      userName: user.username,
      avatar: user.avatar,
      map: gameconfig.map,
    });

    console.log(`[QUEUE STATE AFTER]`, Object.entries(queues).map(([size, q]) =>
      `${size}p: ${q.length} players [${q.map(p => `${p.userName}(${p.userId})`).join(", ")}]`
    ).join(" | "));

    if (queue.length >= gameconfig.players) {

      console.log(`[MATCH FOUND] Queue for ${gameconfig.players}p is full (${queue.length}/${gameconfig.players})`);
      console.log(`[CREATING ROOM] Starting countdown for matched players`);
      const room = createRoom(io, gameconfig.players);
      startCountdown(io, room);
    } else {
      console.log(`[WAITING] ${queue.length}/${gameconfig.players} players in queue`);
    }
    console.log(`========================================\n`);
  });

  socket.on("queue:leave", () => {
    console.log(`\n========== QUEUE LEAVE REQUEST ==========`);
    console.log(`Socket: ${socket.id}`);

    const user = socket.data.user;
    if (user && typeof user.id === "number") {
      console.log(`[REMOVING BY USER ID] ${user.username} (ID: ${user.id})`);
      removeFromAllQueues(user.id);
    }

    console.log(`[REMOVING BY SOCKET ID] ${socket.id}`);
    removeSocketFromQueues(socket.id);

    console.log(`[EMITTING] queue:left to socket ${socket.id}`);

    console.log(`[QUEUE STATE]`, Object.entries(queues).map(([size, q]) =>
      `${size}p: ${q.length} players [${q.map(p => `${p.userName}(${p.userId})`).join(", ")}]`
    ).join(" | "));
    console.log(`========================================\n`);
  });
}
