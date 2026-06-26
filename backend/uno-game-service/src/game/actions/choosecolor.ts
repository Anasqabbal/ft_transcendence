
import { Server, Socket } from "socket.io";

import {getRoomByUserId } from "../matchmaking/room";
import {Color} from "../tools/types";
import { sendGameStateToRoom } from "../../socket/gamehandlers";
import {refillDeckIfEmpty, nextPlayerIndex, nextActivePlayerIndex, skipPermanentlyDisconnectedPlayers} from "../tools/utils";
import {startTurnTimer } from "../tools/turntimer";

export function handleChooseColor(io: Server, socket: Socket, color: Color) {
  const room = getRoomByUserId(socket.data.user?.id!);
  if (!room || !room.gamestate) return;

  const state = room.gamestate;
  const player = room.players.find(p => p.userId === socket.data.user?.id);
  if (!player) return;

  const pending = state.pendingWild;
  if (!pending || pending.playerIndex !== player.index) return;

  state.currentColor = color;

  if (pending.card.type === "wild_draw4") {
    const drawIndex = nextActivePlayerIndex(
      state.currentPlayerIndex,
      state.direction,
      1,
      room.players.length,
      room
    );
    const drawPlayer = room.players[drawIndex];
    refillDeckIfEmpty(state.deck, state.discardPile);
    for (let i = 0; i < 4; i++) drawPlayer.hand.push(state.deck.pop()!);
    drawPlayer.mustCallUno = false;


    state.currentPlayerIndex = nextPlayerIndex(drawIndex, state.direction, 1, room.players.length);
  } else {
    state.currentPlayerIndex = nextPlayerIndex(
      state.currentPlayerIndex,
      state.direction,
      1,
      room.players.length
    );
  }

  state.pendingWild = null;
  skipPermanentlyDisconnectedPlayers(io, room);
  sendGameStateToRoom(io, room);
  startTurnTimer(io, room, true);
}