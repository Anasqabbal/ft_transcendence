import { Server} from "socket.io";
import { GameRoom, deleteRoom } from "../matchmaking/room";
import {
    ServerGameState,
    Card,
    Color,
} from "./types";

import { validCard, nextPlayerIndex, refillDeckIfEmpty, nextActivePlayerIndex, skipPermanentlyDisconnectedPlayers } from "./utils";
import { handleCardPlayed } from "../actions/handleCardPlayed";
import { sendGameStateToRoom } from "../../socket/gamehandlers";
import { saveGame } from "../gameover";

function applyWildCard(io: Server, room: GameRoom, state: ServerGameState, card: Card, playerIndex: number) {
  const colors: Color[] = ["red", "blue", "green", "yellow"];
  state.currentColor = colors[Math.floor(Math.random() * colors.length)];

  if (card.type === "wild_draw4") {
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

  skipPermanentlyDisconnectedPlayers(io, room);
  sendGameStateToRoom(io, room);
  startTurnTimer(io, room);
}

export async function forceDrawForCurrentPlayer(io: Server, room: GameRoom) {
  const state = room.gamestate;
  if (!state) return;

  if (state.pendingWild) 
  {
    const playingPlayerIndex = state.pendingWild.playerIndex;
    const playingPlayer = room.players.find(p => p.index === playingPlayerIndex);
    
    applyWildCard(io, room, state, state.pendingWild.card, playingPlayerIndex);
    state.pendingWild = null;

  
    if (playingPlayer && playingPlayer.hand.length === 0) {
      state.winnerIndex = playingPlayer.index;
      sendGameStateToRoom(io, room);
      await saveGame(room);
      clearTurnTimer(room);
      deleteRoom(room.id);
      return;
    }
    sendGameStateToRoom(io, room);
    
    return;
  }

  const serverPlayer = room.players[state.currentPlayerIndex];

  if (serverPlayer?.permanentlyDisconnected) {
    state.currentPlayerIndex = nextPlayerIndex(state.currentPlayerIndex, state.direction, 1, state.players.length);
    skipPermanentlyDisconnectedPlayers(io, room);
    sendGameStateToRoom(io, room);
    startTurnTimer(io, room);
    return;
  }

  const player = state.players[state.currentPlayerIndex];
  const topCard = state.discardPile[state.discardPile.length - 1];
  const color = state.currentColor;

  refillDeckIfEmpty(state.deck, state.discardPile);

  let cardToPlay = player.hand.find(card => validCard(card, topCard, color));

  if (!cardToPlay) {
    const drawnCard = state.deck.pop()!;
    player.hand.push(drawnCard);

    if (!validCard(drawnCard, topCard, color)) {
      state.currentPlayerIndex = nextPlayerIndex(state.currentPlayerIndex, state.direction, 1, state.players.length);
      state.turnCounter++;
      skipPermanentlyDisconnectedPlayers(io, room);
      sendGameStateToRoom(io, room);
      startTurnTimer(io, room);
      return;
    }

    cardToPlay = drawnCard;
  }

  if (player.hand.length === 2) player.mustCallUno = true;
  state.discardPile.push(cardToPlay);
  player.hand = player.hand.filter(c => c !== cardToPlay);

  if (cardToPlay.type === "wild" || cardToPlay.type === "wild_draw4") {
    const playingPlayerIndex = state.currentPlayerIndex; 
    const playingPlayer = room.players.find(p => p.index === playingPlayerIndex);
    
    applyWildCard(io, room, state, cardToPlay, playingPlayerIndex);
    state.pendingWild = null;
  
    if (playingPlayer && playingPlayer.hand.length === 0) {
      state.winnerIndex = playingPlayer.index;
      sendGameStateToRoom(io, room);
      await saveGame(room);
      clearTurnTimer(room);
      deleteRoom(room.id);
      return;
    }
    sendGameStateToRoom(io, room);
    return;
  }

  handleCardPlayed(room, cardToPlay);
  skipPermanentlyDisconnectedPlayers(io, room);

  if (player.hand.length === 0) {
    state.winnerIndex = player.index;
    await saveGame(room);
    sendGameStateToRoom(io, room);
    clearTurnTimer(room);
    deleteRoom(room.id);
    return;
  }

  state.turnCounter++;
  sendGameStateToRoom(io, room);
  startTurnTimer(io, room);
}

export  const TURN_TIME_MS = 10_000;

export function clearTurnTimer(room: GameRoom) {
    if (room.turnTimer) {
      clearTimeout(room.turnTimer);
      room.turnTimer = undefined;
    }
    if (room.turnCountdown) {
      clearInterval(room.turnCountdown);
      room.turnCountdown = undefined;
    }
  }

  export function startTurnTimer(io: Server, room: GameRoom, resetStart: boolean = true) {
    clearTurnTimer(room);

    if (resetStart) {
      room.turnStartedAt = Date.now();
    }

    let count = TURN_TIME_MS / 1000;
    io.to(room.id).emit("turn:timer", count);

    const countdownInterval = setInterval(() => {
      count--;
      io.to(room.id).emit("turn:timer", count );
      if (count <= 0) clearInterval(countdownInterval);
    }, 1000);

    room.turnCountdown = countdownInterval;

    room.turnTimer = setTimeout(() => {
      clearInterval(countdownInterval);
      forceDrawForCurrentPlayer(io, room);
    }, TURN_TIME_MS);
  }
