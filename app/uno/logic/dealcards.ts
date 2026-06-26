import { Player, Card} from "./types";
import { createDeck } from "./deck";

export function dealCards(deck: Card[], playersSize: number): Player[] {
    const players: Player[] = Array.from({ length: playersSize }, (_, index) => ({
      id: index === 0 ? "me" : `bot ${index}`,
      hand: [],
      uno: false,
      mustCallUno: false,
    }));

    for (let round = 0; round < 7; round++) {
      for (let i = 0; i < players.length; i++) {
        const card = deck.pop();
        if (card) players[i].hand.push(card);
      }
    }

    return players;
  }
