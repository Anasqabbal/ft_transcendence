
export type Position = 'top' | 'bottom' | 'left' | 'right';

export type Phase = "idle" | "queue" | "matched"  |"playing"| "alreadyinqueue" | "alreadyplaying";

export interface Player {
  id: string;
  hand: Card[]; 
}

export interface GameState {
  players: Player[];
  deck: Card[];
  discardPile: Card[];
  currentPlayerIndex: number;
  direction: 1 | -1;
  current_color: Color
  pendingWild: PendingWild;
  turn_counter:number;
  winnerIndex: number | null;
}

export type PendingWild = {
  card: Card;
  playerIndex: number;
} | null;

export const positionsByCount: Record<number, Position[]> = {
  2: ["bottom", "top"],
  3: ["bottom", "left", "top"],
  4: ["bottom", "left", "top", "right"],
};

export type Color = 'red' | 'blue' | 'green' | 'yellow' | 'wild';

export type CardType =
    | 'number'
    | 'skip'
    | 'reverse'
    | 'draw2'
    | 'wild'
    | 'wild_draw4';

export interface Card {
    color: Color;
    type: CardType;
    value?: number;
}

export interface ServerPlayer {
    userId: number;
    socketId: string | null;
    userName: string;
    avatar: string | null;
    hand: Card[];
    mustCallUno: boolean;
    connected: boolean;
    index: number;
    permanentlyDisconnected:boolean;
    map:number;
}

export interface ServerGameState {
    players: ServerPlayer[];
    deck: Card[];
    discardPile: Card[];
    currentPlayerIndex: number;
    direction: 1 | -1;
    currentColor: Color;
    winnerIndex: number | null;
    turnCounter: number;
    pendingWild: null | {
        playerIndex: number;
        card: Card;
    };
}

export interface PublicPlayer {
    UserName: string;
    userId: number;
    socketId: string | null;
    avatar: string | null;
    handCount: number;
    mustCallUno: boolean;
    permanentlyDisconnected:boolean;
}

export interface ClientMe {
    playerIndex: number;
    hand: Card[];
    map:number;
}

export interface ClientGameState {
    currentPlayerIndex: number;
    direction: 1 | -1;
    currentColor: Color;
    discardTop: Card;
    deckCount: number;
    winnerIndex: number | null;
    turnCounter: number;
    players: PublicPlayer[];
    me: ClientMe;
    pendingWild: null | {
        playerIndex: number;
        card: Card;
    };
}

export type UnoGameConfig = {
    gameType: "online" | "offline";
    players: number;
    map: number;
  };


  export const maps = [
    { id: 1, name: "NEON CITY", image: "/BOARDS/board1.png" },
    { id: 2, name: "CYBER SPACE", image: "/BOARDS/board2.png" },
    { id: 3, name: "DIGITAL REALM", image: "/BOARDS/board3.png" },
    { id: 4, name: "RETRO ARCADE", image: "/BOARDS/board4.jpeg" },
  ];
