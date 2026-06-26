import { Server, Socket } from "socket.io";
import {deleteRoom, getRoomByUserId } from "../game/matchmaking/room";

import { clearTurnTimer} from "../game/tools/turntimer";
import { removeSocketFromQueues } from "../game/matchmaking/queue";
import { saveGame } from "../game/gameover";
import { sendGameStateToRoom} from "./gamehandlers";

import { startTurnTimer, forceDrawForCurrentPlayer, TURN_TIME_MS } from "../game/tools/turntimer";
import { nextPlayerIndex, skipPermanentlyDisconnectedPlayers } from "../game/tools/utils";

export function registerDisconnectHandlers(io: Server, socket: Socket) {
  socket.on("disconnect", async () => {
    removeSocketFromQueues(socket.id);

    const room = getRoomByUserId(socket.data.user?.id!);
    if (!room || !room.gamestate) return;

    const player = room.players.find(p => p.userId === socket.data.user?.id);
    if (!player) return;

      player.connected = false;
      player.socketId = null;

    io.to(room.id).emit("player:disconnected", { userId: player.userId });

    const allDisconnected = room.players.every(p => !p.connected);
    if (allDisconnected) {
      deleteRoom(room.id);
      return;
    }

    if (room.gamestate.currentPlayerIndex === player.index && !room.turnTimer) {
        clearTurnTimer(room);
        startTurnTimer(io, room, false);
      }
  });

  socket.on("game:leave", async()=>{
    const room = getRoomByUserId(socket.data.user?.id!);
    if (!room || !room.gamestate) return;

     const state = room.gamestate;
    if (!state) return;

    const player = room.players.find(p => p.userId === socket.data.user?.id);
    if (!player) return;

    player.connected = false;
    player.socketId = '';
    clearTurnTimer(room);

    if (room.players.length === 2 ) {
      const winner = room.players.find(p => p.userId !== player.userId);
      if (!winner) return;

      state.winnerIndex = winner.index;
      await saveGame(room);
      sendGameStateToRoom(io, room);
      clearTurnTimer(room);
      deleteRoom(room.id);
      return;
    }
    else
    {
      player.permanentlyDisconnected = true;

      const activePlayers = room.players.filter(p => !p.permanentlyDisconnected);
      if (activePlayers.length === 1)
      {
        const winner = activePlayers[0];
        if (!winner) return;
        state.winnerIndex = winner.index;
        await saveGame(room);
        sendGameStateToRoom(io,room);
        clearTurnTimer(room);
        deleteRoom(room.id);
        return;
      }
    }
    if (state.currentPlayerIndex === player.index)
    {
      state.currentPlayerIndex = nextPlayerIndex(state.currentPlayerIndex, state.direction, 1, state.players.length);
      skipPermanentlyDisconnectedPlayers(io, room);
    }  
     sendGameStateToRoom(io, room)
     startTurnTimer(io, room)
  })

  socket.on("game:check", () => {
    const room = getRoomByUserId(socket.data.user.id);

    if (room && room.gamestate) {

      socket.emit("game:restore");
    }
  });

  socket.on("game:rejoin", () => {

    const room = getRoomByUserId(socket.data.user.id);
    if (!room || !room.gamestate) {
      return;
    }

    const player = room.players.find(p => p.userId === socket.data.user.id);
    if (!player) {
      return;
    }


    player.socketId = socket.id;
    player.connected = true;
    player.permanentlyDisconnected = false;
    socket.join(room.id);
    sendGameStateToRoom(io, room);


    sendGameStateToRoom(io, room);

    if (room.gamestate.currentPlayerIndex === player.index) {
      const elapsed = Date.now() - (room.turnStartedAt ?? 0);
      const remaining = Math.max(TURN_TIME_MS - elapsed, 0);

      let count = Math.ceil(remaining / 1000);

      io.to(room.id).emit("turn:timer",  count);

      clearTurnTimer(room);

      const countdownInterval = setInterval(() => {
        count--;
        io.to(room.id).emit("turn:timer",  count);
        if (count <= 0) clearInterval(countdownInterval);
      }, 1000);

      room.turnCountdown = countdownInterval;

      if (remaining > 0) {
        room.turnTimer = setTimeout(() => {
          forceDrawForCurrentPlayer(io, room);
        }, remaining);
      } else {
        forceDrawForCurrentPlayer(io, room);
      }
    }
  });

}
