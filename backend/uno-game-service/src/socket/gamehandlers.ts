import { Server, Socket } from "socket.io";

import { GameRoom, rooms } from "../game/matchmaking/room";
import {
    ClientGameState,
} from "../game/tools/types";
import { handlePlayCard } from "../game/actions/playcard";
import { handleDrawCard } from "../game/actions/drawcard";
import { handleChooseColor } from "../game/actions/choosecolor";
import { handleUnoButton } from "../game/actions/unobutton";
import { PlayCardPayloadSchema, ChooseColorPayloadSchema } from "./schemas";

export function sendGameStateToRoom(io:Server,room:GameRoom)
{

  if (!rooms.has(room.id)) return;
  if (!room.gamestate) return;  
  room.players.forEach((player) =>{
    const socket = io.sockets.sockets.get(player.socketId!);
    if (!socket) return;
    const clientstate : ClientGameState = {
      currentPlayerIndex: room.gamestate!.currentPlayerIndex,
      direction : room.gamestate!.direction,
      currentColor: room.gamestate!.currentColor,
      discardTop:room.gamestate!.discardPile[room.gamestate!.discardPile.length - 1]!,
      deckCount:room.gamestate!.deck.length,
      winnerIndex: room.gamestate!.winnerIndex,
      turnCounter: room.gamestate!.turnCounter,

      players:room.players.map(p=>({
        socketId:p.socketId || "",
        userId:p.userId,
        UserName:p.userName,
        avatar:p.avatar,
        handCount:p.hand.length,
        mustCallUno:p.mustCallUno,
        permanentlyDisconnected:p.permanentlyDisconnected,
      })),
      me:{
        playerIndex:player.index,
        hand:player.hand,
        map:player.map,
      },
      pendingWild:room.gamestate!.pendingWild,
    };
    socket.emit("game:update", clientstate);
  });
}

export function registerGameHandlers(io: Server, socket: Socket) {

  socket.on("game:playCard", (data: unknown) => {
    const result = PlayCardPayloadSchema.safeParse(data);
    if (!result.success) {
      return;
    }
    handlePlayCard(io, socket, result.data);
  });

  socket.on("game:drawCard", () => {

    handleDrawCard(io, socket);
  });

  socket.on("game:chooseColor", (data: unknown) => {
    const result = ChooseColorPayloadSchema.safeParse(data);
    if (!result.success) {
      return;
    }
    handleChooseColor(io, socket, result.data.color);
  });

  socket.on("game:unoCall", () => {
    handleUnoButton(io, socket);
  });
}

