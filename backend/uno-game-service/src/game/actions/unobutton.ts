
import { Server, Socket } from "socket.io";

import {getRoomByUserId } from "../matchmaking/room";

import { sendGameStateToRoom } from "../../socket/gamehandlers";

export function handleUnoButton(io:Server,socket:Socket)
{
    const room = getRoomByUserId(socket.data.user?.id!);
    if (!room || !room.gamestate) return;
    const state = room.gamestate;

    const playerIndex = room.players.findIndex(p=>p.userId === socket.data.user?.id);
    if (playerIndex === -1) return;

    const player = room.players[playerIndex];

    if (player.hand.length === 2) {
        player.mustCallUno = true;
    }     
    sendGameStateToRoom(io, room);
}
