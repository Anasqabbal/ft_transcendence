
import { Server, Socket } from "socket.io";

import {getRoomByUserId } from "../matchmaking/room";

import {deleteRoom } from "../matchmaking/room";
import {Card} from "../tools/types";
import { sendGameStateToRoom } from "../../socket/gamehandlers";
import { validCard, skipPermanentlyDisconnectedPlayers} from "../tools/utils";
import { clearTurnTimer, startTurnTimer } from "../tools/turntimer";
import { handleCardPlayed } from "./handleCardPlayed";

import { saveGame } from "../gameover";

export async function  handlePlayCard( io:Server, socket:Socket, 
    payload: { card: Card; index: number }
  )
  { 
    const room = getRoomByUserId(socket.data.user?.id!);
    if (!room || !room.gamestate) return;

    const player = room.players.find(p => p.userId === socket.data.user?.id);
    if (!player) return;


    if (room.gamestate.currentPlayerIndex !== player.index) return;


    if (!validCard(payload.card, room.gamestate.discardPile[room.gamestate!.discardPile.length - 1], room.gamestate.currentColor))
      return; 
    clearTurnTimer(room);
    socket.emit("card:played", payload.card);

    player.hand.splice(payload.index, 1);
    room.gamestate.discardPile.push(payload.card);
    handleCardPlayed(room, payload.card);
    skipPermanentlyDisconnectedPlayers(io, room);

    if (player.hand.length === 0)
    {
      room.gamestate.winnerIndex = player.index;
      await saveGame(room);
      sendGameStateToRoom(io,room);
      clearTurnTimer(room);
      deleteRoom(room.id);
      return;
    } 
    room.gamestate.turnCounter += 1;

    sendGameStateToRoom(io, room);
    startTurnTimer(io,room, true);
  }