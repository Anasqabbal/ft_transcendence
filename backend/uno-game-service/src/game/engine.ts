
import { Server, Socket } from "socket.io";

import {
    ServerPlayer,
    ServerGameState,
    ClientGameState,
    Card,
    Color,
    UnoGameConfig,
} from "./tools/types";

import { removeFromAllQueues, queues } from "./matchmaking/queue";
import { GameRoom, rooms } from "./matchmaking/room";
import { createDeck, shuffle } from "./tools/deck";
import { startTurnTimer } from "./tools/turntimer";
import { sendGameStateToRoom } from "../socket/gamehandlers";

export function createRoom(io:Server, size:number) {

  const queuedPlayers = queues[size].splice(0, size);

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
    permanentlyDisconnected:false,
    map:qp.map,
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

export function startGame(io:Server,room:GameRoom)
{
  const deck = createDeck();

  for (const player of room.players){
      player.hand = deck.splice(0, 7);
  }
  let topCard;
  while (true)
  {
    topCard = deck.pop()!
    if (topCard?.type === 'number')
      break ;
    deck.push(topCard);
    shuffle(deck);
  }
  const discardPile = [topCard];
  const state: ServerGameState = {

    players: room.players,
    deck,
    discardPile,
    currentPlayerIndex: 0,
    direction:1,
    currentColor: discardPile[0].color,
    winnerIndex:null,
    turnCounter:0,
    pendingWild:null,
  };
  room.gamestate = state;
  room.createdAt = new Date()
  sendGameStateToRoom(io,room);
  startTurnTimer(io,room);
}

