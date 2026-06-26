"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const dbPath = path_1.default.resolve(process.cwd(), 'data', 'game_data.sqlite');
const db = new better_sqlite3_1.default(dbPath);
db.pragma('journal_mode = WAL');
const initDb = () => {
    db.exec(`
    CREATE TABLE IF NOT EXISTS players (
        playerId TEXT PRIMARY KEY,
        playerName TEXT NOT NULL,
        playerStatus TEXT CHECK(playerStatus IN ('idle', 'online', 'offline')) DEFAULT 'idle',
        color TEXT,
        symbol TEXT,
        imgUrl TEXT,
        gamesWon INTEGER DEFAULT 0,
        gamesLost INTEGER DEFAULT 0,
        gamesTied INTEGER DEFAULT 0,
        gamesPlayed INTEGER DEFAULT 0,
        ItsMyturn INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        points INTEGER DEFAULT 0,
        winRate REAL DEFAULT 0.0,
        rank INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS games (
      roomId TEXT PRIMARY KEY,
      type TEXT CHECK(type IN ('idle', 'waiting', 'game_start', 'opponent_disconnected', 'opponent_back', 'make_move', 'gameDone', 'give_up')) DEFAULT 'idle',
      playerId TEXT,
      opponentId TEXT,
      board TEXT, -- Will store your (string | null)[] array as JSON string
      gameIndex INTEGER,
      winner TEXT,
      turn TEXT CHECK(turn IN ('X', 'O')),
      gameState INTEGER DEFAULT 1,
      message TEXT,
      FOREIGN KEY(playerId) REFERENCES players(playerId),
      FOREIGN KEY(opponentId) REFERENCES players(playerId)
    );
  `);
};
initDb();
exports.default = db;
//# sourceMappingURL=db.js.map