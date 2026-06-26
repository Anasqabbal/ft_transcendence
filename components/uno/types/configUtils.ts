import {
  UnoGameConfig,
  AVAILABLE_MAPS,
  DEFAULT_CONFIG,
  TOURNAMENT_PLAYER_COUNT
} from "./gameConfig";

export function parseGameConfigFromURL(searchParams: URLSearchParams): UnoGameConfig {
  const mode = searchParams.get("mode") as "classic" | "tournament" | null;
  const playTypeParam = searchParams.get("playType") as "local" | "online" | null;
  const playersParam = searchParams.get("players");
  const mapIdParam = searchParams.get("mapId");
  const mapNameParam = searchParams.get("mapName");

  const validatedMode = mode === "classic" || mode === "tournament" ? mode : DEFAULT_CONFIG.mode;

  const playType = playTypeParam === "local" || playTypeParam === "online" ? playTypeParam : DEFAULT_CONFIG.playType;

  let numberOfPlayers = playersParam ? parseInt(playersParam, 10) : DEFAULT_CONFIG.numberOfPlayers;

  if (validatedMode === "tournament") {
    numberOfPlayers = TOURNAMENT_PLAYER_COUNT;
  } else {
    if (![2, 3, 4].includes(numberOfPlayers)) {
      numberOfPlayers = DEFAULT_CONFIG.numberOfPlayers;
    }
  }

  let mapId = mapIdParam ? parseInt(mapIdParam, 10) : DEFAULT_CONFIG.mapId;
  if (![1, 2, 3, 4].includes(mapId)) {
    mapId = DEFAULT_CONFIG.mapId;
  }

  const map = AVAILABLE_MAPS.find(m => m.id === mapId);
  const mapName = map ? map.name : (mapNameParam || DEFAULT_CONFIG.mapName);

  return {
    mode: validatedMode,
    playType,
    numberOfPlayers,
    mapId,
    mapName,
  };
}

export function gameConfigToURLParams(config: UnoGameConfig): string {
  const params = new URLSearchParams({
    mode: config.mode,
    playType: config.playType,
    players: config.numberOfPlayers.toString(),
    mapId: config.mapId.toString(),
    mapName: config.mapName,
  });

  return params.toString();
}

export function isValidGameConfig(config: Partial<UnoGameConfig>): boolean {
  if (config.mode && !["classic", "tournament"].includes(config.mode)) {
    return false;
  }

  if (config.numberOfPlayers !== undefined) {
    if (config.mode === "tournament" && config.numberOfPlayers !== TOURNAMENT_PLAYER_COUNT) {
      return false;
    }
    if (config.mode === "classic" && ![2, 3, 4].includes(config.numberOfPlayers)) {
      return false;
    }
  }

  if (config.mapId !== undefined && ![1, 2, 3, 4].includes(config.mapId)) {
    return false;
  }

  return true;
}

export function getMapImage(mapId: number): string | null {
  const map = AVAILABLE_MAPS.find(m => m.id === mapId);
  return map ? map.image : null;
}

export function getMapName(mapId: number): string | null {
  const map = AVAILABLE_MAPS.find(m => m.id === mapId);
  return map ? map.name : null;
}
