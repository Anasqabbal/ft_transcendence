

import {
    Card
} from "../tools/types";

import { GameRoom } from "../matchmaking/room";

import { refillDeckIfEmpty, nextPlayerIndex, nextActivePlayerIndex} from "../tools/utils";

export function handleCardPlayed(room: GameRoom, card: Card) {
  const state = room.gamestate!;
  const playedIndex = state.currentPlayerIndex;
  const len: number = state.players.length;

  switch (card.type) {
    case "skip": {
      const skipIdx = nextActivePlayerIndex(playedIndex, state.direction, 1, len, room);
      state.currentColor = card.color;
      state.currentPlayerIndex = nextPlayerIndex(skipIdx, state.direction, 1, len);
      break;
    }

    case "reverse": {
      state.direction *= -1;
      state.currentColor = card.color;

      const activePlayers = room.players.filter(p => !p.permanentlyDisconnected);

      if (activePlayers.length === 2) {
        const skipIdx = nextActivePlayerIndex(playedIndex, state.direction, 1, len, room);
        state.currentPlayerIndex = nextPlayerIndex(skipIdx, state.direction, 1, len);
      } else {
        state.currentPlayerIndex = nextPlayerIndex(playedIndex, state.direction, 1, len);
      }
      break;
    }

    case "draw2": {
      const drawIdx = nextActivePlayerIndex(playedIndex, state.direction, 1, len, room);
      const drawPlayer = room.players[drawIdx];
      refillDeckIfEmpty(state.deck, state.discardPile);
      drawPlayer.hand.push(state.deck.pop()!, state.deck.pop()!);
      drawPlayer.mustCallUno = false;
      state.currentColor = card.color;
      state.currentPlayerIndex = nextPlayerIndex(drawIdx, state.direction, 1, len);
      break;
    }

    case "wild":
    case "wild_draw4": {
      state.pendingWild = { playerIndex: playedIndex, card };
      return;
    }

    default: {
      state.currentColor = card.color;
      state.currentPlayerIndex = nextPlayerIndex(playedIndex, state.direction, 1, len);
      break;
    }
  }

  const player = state.players[playedIndex];
  if (!player.mustCallUno && player.hand.length === 1) {
    player.hand.push(...state.deck.splice(0, 2));
  }
}