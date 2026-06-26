import { Card, Color } from "./types";

export function shuffle(deck: Card[]): Card[] {
    for (let x = deck.length - 1; x >= 0; x--) {
        let y = Math.floor(Math.random() * (x + 1));
        [deck[x], deck[y]] = [deck[y], deck[x]];
    }
    return deck;
}

export function createDeck(): Card[] {
    const colors: Color[] = ['red', 'blue', 'green', 'yellow'];
    const deck: Card[] = [];

    for (let y = 0; y < colors.length; y++) {
        const color = colors[y];
        for (let x = 0; x <= 9; x++) {
            deck.push({ color, type: 'number', value: x });
            if (x !== 0)
                deck.push({ color, type: 'number', value: x });
        }

        for (let x = 0; x < 2; x++) {
            deck.push({ color, type: 'skip' });
            deck.push({ color, type: 'draw2' });
            deck.push({ color, type: 'reverse' });
        }
    }

    for (let x = 0; x < 4; x++) {
        deck.push({ color: 'wild', type: 'wild' });
        deck.push({ color: 'wild', type: 'wild_draw4' });
    }

    return shuffle(deck);
}
