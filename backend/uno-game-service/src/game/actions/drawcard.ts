
import { Server, Socket } from "socket.io";

import {getRoomByUserId } from "../matchmaking/room";

import { sendGameStateToRoom } from "../../socket/gamehandlers";
import { validCard, refillDeckIfEmpty, nextPlayerIndex} from "../tools/utils";
import { clearTurnTimer, startTurnTimer } from "../tools/turntimer";
import { skipPermanentlyDisconnectedPlayers } from "../tools/utils";

export function handleDrawCard(io:Server,socket:Socket)
{
  const room = getRoomByUserId(socket.data.user?.id!);
  if (!room || !room.gamestate) return;

  const player = room.players.find(p => p.userId === socket.data.user?.id);
  if (!player) return;
  if (room.gamestate.currentPlayerIndex !== player.index) return;


  clearTurnTimer(room);


  const topCard =
    room.gamestate.discardPile[
      room.gamestate.discardPile.length - 1
    ];
  const color = room.gamestate.currentColor;

  const hasValidMove = player.hand.some(card =>
    validCard(card, topCard, color)
  );

  if (hasValidMove) return;

  refillDeckIfEmpty(room.gamestate.deck, room.gamestate.discardPile);

  const drawnCard = room.gamestate.deck.pop()!;
  player.hand.push(drawnCard);

  if (player.hand.length !== 1) {
    player.mustCallUno = false;
  }
  if (validCard(drawnCard, topCard, color))
  {
    sendGameStateToRoom(io,room);
    startTurnTimer(io,room);
    return;
  }

  room.gamestate.currentPlayerIndex = nextPlayerIndex(room.gamestate.currentPlayerIndex, room.gamestate.direction, 1, room.players.length);
  skipPermanentlyDisconnectedPlayers(io, room);
  room.gamestate.turnCounter += 1;
  sendGameStateToRoom(io,room);
  startTurnTimer(io,room, true);
}
