

export type GameMode = "classic" | "tournament";
export type PlayType = "local" | "online";

export interface UnoGameConfig {

  mode: GameMode;


  playType: PlayType;


  numberOfPlayers: number;


  mapId: number;


  mapName: string;
}

export interface MapInfo {
  id: number;
  name: string;
  image: string;
}

export const AVAILABLE_MAPS: MapInfo[] = [
  { id: 1, name: "NEON CITY", image: "/BOARDS/board1.png" },
  { id: 2, name: "CYBER SPACE", image: "/BOARDS/board2.png" },
  { id: 3, name: "DIGITAL REALM", image: "/BOARDS/board3.png" },
  { id: 4, name: "RETRO ARCADE", image: "/BOARDS/board4.jpeg" },
];

export const DEFAULT_CONFIG: UnoGameConfig = {
  mode: "classic",
  playType: "online",
  numberOfPlayers: 2,
  mapId: 1,
  mapName: "NEON CITY",
};

export const TOURNAMENT_PLAYER_COUNT = 4;

export const CLASSIC_PLAYER_OPTIONS = [2, 3, 4];
