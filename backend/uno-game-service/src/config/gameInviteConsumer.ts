import { getChannel } from "../config/rabbitmq";
import type { ConsumeMessage } from "amqplib";
import { Server } from "socket.io";
import { startCountdown } from "../socket/queuehandlers";
import { QueuedPlayer, findSocketByUserId } from "../game/matchmaking/queue";
import { createRoomFromPlayers, getRoomByUserId } from "../game/matchmaking/room";

const GAME_QUEUE = "game_invites";
const GAME_EXCHANGE = "game_events";


export async function setupGameInviteConsumer(io: Server): Promise<void> {

  const channel = getChannel();

  if (!channel) {
    return;
  }

  try {
    await channel.assertExchange(GAME_EXCHANGE, "topic", { durable: true });
    await channel.assertQueue(GAME_QUEUE, { durable: true });
    await channel.bindQueue(GAME_QUEUE, GAME_EXCHANGE, "game.invite.accepted");
    await channel.prefetch(1);

    await channel.consume(GAME_QUEUE, async (msg: ConsumeMessage | null) => {
      if (!msg) return;
    
      try {
        const data = JSON.parse(msg.content.toString());
        const { player1, player2 } = data;
    
        const room1 = getRoomByUserId(player1);
        const room2 = getRoomByUserId(player2);
    
        if (room1 || room2) {
          channel.ack(msg);
          return;
        }
    
        const tryStart = (attempts = 0) => {
          const socket1 = findSocketByUserId(io, player1);
          const socket2 = findSocketByUserId(io, player2);
    
          if (!socket1 || !socket2) {
            if (attempts >= 10) {
              channel.ack(msg);
              return;
            }
            setTimeout(() => tryStart(attempts + 1), 1000);
            return;
          }
    
          const r1 = getRoomByUserId(player1);
          const r2 = getRoomByUserId(player2);
          if (r1 || r2) {
            const freeSocket = r1 ? socket2 : socket1;
            freeSocket.emit("queue:alreadyPlaying");
            channel.ack(msg);
            return;
          }
    
          const invitedPlayers: QueuedPlayer[] = [
            { userId: player1, socketId: socket1.id, userName: socket1.data.user.username, avatar: socket1.data.user.avatar, map: 4 },
            { userId: player2, socketId: socket2.id, userName: socket2.data.user.username, avatar: socket2.data.user.avatar, map: 4 },
          ];
    
          const room = createRoomFromPlayers(io, invitedPlayers);
          startCountdown(io, room);
          channel.ack(msg);
        };
    
        tryStart();
      } catch (err) {
        channel.nack(msg, false, false);
      }
    });

  } catch (error) {
    return;
  }
}