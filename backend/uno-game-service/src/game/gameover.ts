import { GameRoom, rooms } from "../game/matchmaking/room";
import{Game, GameAttributes} from "../server/index"
import { publishGameFinished } from "../config/gamePublisher";

import {
    ServerPlayer,
    ServerGameState,
    ClientGameState,
    Card,
    Color,
} from "../game/tools/types";
import { createDeck } from "./tools/deck";

export async function saveGame(room: GameRoom) {
  const players = room.players;
  const gamestate = room.gamestate;

  if (!gamestate || gamestate.winnerIndex === undefined || gamestate.winnerIndex === null ) return;


    const winner: ServerPlayer = players[gamestate.winnerIndex];
    if (!winner) return;


  try {
    const game = await Game.create({
      player1_id: players[0].userId,
      player2_id: players[1]?.userId ?? null,
      player3_id: players[2]?.userId ?? null,
      player4_id: players[3]?.userId ?? null,
      game_type: "uno",
      winner_id: winner.userId,
      current_players: players.length,
      created_at:room.createdAt,  
    });


    const players_id = players.map(p => p.userId);
    if (!game.winner_id)
      return
    publishGameFinished(game.game_id, game.winner_id, players_id);
  } catch (error) {
  }
}