
export type { PlayerProps as playerProps, GamePayload as gameProps } from "./ttt-schemas";
export { GamePayloadSchema, PlayerSchema } from "./ttt-schemas";


import type { GamePayload } from "./ttt-schemas";

export interface ClientToServerEvents {
    join_game: (data: GamePayload) => void;
    make_move: (data: GamePayload) => void;
    game_started: (data: GamePayload) => void;
    cancel_search: (data: GamePayload) => void;
    reconnect: (data: GamePayload) => void;
    check_status: (data: GamePayload) => void;
}

export interface ServerToClientEvents {
    waiting: (data: GamePayload) => void;
    game_start: (data: GamePayload) => void;
    opponent_disconnected: (data: GamePayload) => void;
    search_canceled: (data: GamePayload) => void;
    make_move: (data: GamePayload) => void;
    opponent_back: (message: string) => void;
    reconnect: (data: GamePayload) => void;
    AlreadyInQueue: (data: GamePayload) => void;
    AlreadyInGame: (data: GamePayload) => void;
}

export type XOGameConfig = {
    gameType: "online" | "offline";
    map: number;
    color: "pink" | "yellow" | "violet" | "green";
    color2?: "pink" | "yellow" | "violet" | "green";
};

export const maps = [
    { id: 1, name: "NEON CITY", image: "/BOARDS/board1.png" },
    { id: 2, name: "CYBER SPACE", image: "/BOARDS/board2.png" },
    { id: 3, name: "DIGITAL REALM", image: "/BOARDS/board3.png" },
    { id: 4, name: "RETRO ARCADE", image: "/BOARDS/board4.jpeg" },
];

export const colors = [
    { id: 1, name: "yellow", value: "#f0f70f" },
    { id: 2, name: "pink", value: "#da0782" },
    { id: 3, name: "violet", value: "#8208da" },
    { id: 4, name: "green", value: "#a6f540" },
];
