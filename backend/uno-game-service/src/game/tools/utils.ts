import { Card, Color } from "./types";
import { shuffle } from "./deck";
import{Server} from "socket.io";
import { GameRoom } from "../matchmaking/room";
import { sendGameStateToRoom } from "../../socket/gamehandlers";

export function nextPlayerIndex(currentPlayerIndex:number, direction:number, step:number = 1, playersLength:number):number
{
  return((currentPlayerIndex + direction * step + playersLength) % playersLength)
}

export function refillDeckIfEmpty(deck: Card[], discardPile: Card[]): void {
    if (deck.length > 0) return;

    const topCard: Card = discardPile.pop()!;
    if (!topCard) return;

    while (discardPile.length > 0) {
        deck.push(discardPile.pop()!);
    }
    shuffle(deck);

    discardPile.push(topCard);
}

export function validCard(card: Card, topCard: Card, currentColor: Color): boolean {
    if (card.color === 'wild') return true;

    const activeColor = currentColor ?? topCard.color;
    if (card.color === activeColor) return true;

    if (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) return true;

    if (card.type === topCard.type && card.type !== 'number') return true;

    return false;
}

export function skipPermanentlyDisconnectedPlayers(io: Server, room: GameRoom) {
    const state = room.gamestate;
    if (!state) return;

    const nextPlayer = room.players.find(p => p.index === state.currentPlayerIndex);

    if (nextPlayer?.permanentlyDisconnected) {
      state.currentPlayerIndex = nextPlayerIndex(
        state.currentPlayerIndex,
        state.direction,
        1,
        state.players.length
      );
      sendGameStateToRoom(io, room);
      skipPermanentlyDisconnectedPlayers(io, room);
    }
  }

  export function nextActivePlayerIndex(
    currentIndex: number,
    direction: number,
    steps: number,
    len: number,
    room: GameRoom
  ): number {
    let idx = nextPlayerIndex(currentIndex, direction, steps, len);

    while (room.players[idx]?.permanentlyDisconnected) {
      idx = nextPlayerIndex(idx, direction, 1, len);
    }

    return idx;
  }
