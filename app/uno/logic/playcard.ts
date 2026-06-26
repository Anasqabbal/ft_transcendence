import { dealCards } from "./dealcards";
import { createDeck } from "./deck";
import { Card } from "./types";
import { Player } from "./types";
import { GameState } from "./types";
import { shuffle } from "./deck";
import { Color } from "./types";

export function refillDeckIfEmpty(deck:Card[], discardPile:Card[]):void
{
    if (deck.length > 0) return;

    const topCard:Card = discardPile.pop()!;

    if (!topCard) return;

    deck = shuffle(discardPile);

    discardPile = [topCard];
}

export function validCard(card:Card, topCard:Card, current_color:Color):boolean
{
    if (card.color === 'wild') return true;

    const activeColor = current_color ?? topCard.color;
    if (card.color === activeColor) return true;

    if (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) return true

    if (card.type === topCard.type && card.type !== 'number') return true;

    return false;
}

export function nextPlayerIndex(gamestate:GameState, direction:number, step:number = 1):number
{
    const len:number = gamestate.players.length;

    return((gamestate.currentPlayerIndex + direction * step + len) % len)
}
