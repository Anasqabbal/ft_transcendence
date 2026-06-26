export interface playerPros {
    playerName: string;
    playerId: string;
    playerStatus: "idle" | "online" | "offline" | "AlreadyInGame" | "AlreadyInQueue";
    color: string;
    symbol: string;
    gamesWon: number;
    gamesLost: number;
    gamesTied: number;
    gamesPlayed: number;
    ItsMyturn?: boolean;
    level?: number;
    points?: number;
    winRate?: number;
    rank?: number;
    imgUrl?: string | null;
}
export interface gameHistoryProps {
    roomId: string;
    playerId: string;
    opponentId: string;
    board: (string | null)[];
    gameIndex: number;
    winner: 'playerid' | 'opponentid' | 'Draw';
    gameState: "finished" | "ongoing" | "canceled";
    timeStamp: string;
}
export interface gamePros {
    type: 'idle' | 'waiting' | 'game_start' | 'opponent_disconnected' | 'opponent_back' | 'make_move' | 'gameDone' | 'give_up' | 'search_canceled' | 'AlreadyInQueue' | 'AlreadyInGame' | "check_status";
    Player?: playerPros;
    Oponent?: playerPros;
    roomId?: string;
    board?: (string | null)[];
    index?: number;
    winner?: 'X' | 'O' | 'Draw' | null;
    turn?: "X" | "O";
    gameState?: boolean;
    message: string;
}
export interface ClientToServerEvents {
    join_game: (data: gamePros) => void;
    make_move: (data: gamePros) => void;
    game_started: (data: gamePros) => void;
    cancel_search: (data: gamePros) => void;
    reconnect: (data: gamePros) => void;
    check_status: (data: gamePros) => void;
}
export interface ServerToClientEvents {
    waiting: (data: gamePros) => void;
    game_start: (data: gamePros) => void;
    opponent_disconnected: (data: gamePros) => void;
    search_canceled: (data: gamePros) => void;
    make_move: (date: gamePros) => void;
    opponent_back: (message: string) => void;
    reconnect: (data: gamePros) => void;
    AlreadyInQueue: (data: gamePros) => void;
    AlreadyInGame: (data: gamePros) => void;
}
//# sourceMappingURL=types.d.ts.map