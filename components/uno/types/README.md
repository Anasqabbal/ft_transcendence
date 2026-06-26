# UNO Game Configuration System

This document explains how to use the UNO game configuration system for game developers.

## Overview

The configuration system provides a clean interface for managing game settings selected by users through the configuration page. It supports two game modes:

- **Classic Mode**: Allows 2-4 players with customizable settings
- **Tournament Mode**: Fixed 4 players with competitive rules

## Files Structure

```
components/uno/types/
├── gameConfig.ts      # TypeScript interfaces and constants
├── configUtils.ts     # Helper functions for parsing and validating config
└── README.md          # This file
```

## Quick Start

### 1. Import the Configuration Types

```typescript
import { UnoGameConfig } from '@/components/uno/types/gameConfig';
import { parseGameConfigFromURL } from '@/components/uno/types/configUtils';
```

### 2. Parse Configuration from URL

In your Next.js UNO game page:

```typescript
// app/uno/page.tsx
export default function UnoGamePage({ 
  searchParams 
}: { 
  searchParams: { [key: string]: string | string[] | undefined } 
}) {
  // Parse and validate the configuration
  const gameConfig = parseGameConfigFromURL(new URLSearchParams(searchParams as any));
  
  // Now use the config in your game
  return <UnoGame config={gameConfig} />;
}
```

### 3. Use Configuration in Your Game Component

```typescript
'use client';

import { UnoGameConfig } from '@/components/uno/types/gameConfig';

interface UnoGameProps {
  config: UnoGameConfig;
}

export default function UnoGame({ config }: UnoGameProps) {
  // Access game settings
  const isClassicMode = config.mode === 'classic';
  const isTournamentMode = config.mode === 'tournament';
  const playerCount = config.numberOfPlayers;
  const selectedMap = config.mapId;
  const mapName = config.mapName;

  // Initialize your game with these settings
  useEffect(() => {
    initializeGame({
      players: playerCount,
      mode: config.mode,
      board: selectedMap
    });
  }, [config]);

  return (
    <div>
      <h1>UNO - {config.mode.toUpperCase()} MODE</h1>
      <p>Players: {playerCount}</p>
      <p>Arena: {mapName}</p>
      {/* Your game UI */}
    </div>
  );
}
```

## Configuration Interface

### UnoGameConfig

The main configuration interface:

```typescript
interface UnoGameConfig {
  mode: "classic" | "tournament";    // Game mode
  numberOfPlayers: number;            // 2-4 for classic, always 4 for tournament
  mapId: number;                      // Map ID (1-4)
  mapName: string;                    // Map name for display
}
```

### Map Information

Available maps are defined in `AVAILABLE_MAPS`:

```typescript
const AVAILABLE_MAPS: MapInfo[] = [
  { id: 1, name: "NEON CITY", image: "/BOARDS/board1.png" },
  { id: 2, name: "CYBER SPACE", image: "/BOARDS/board2.png" },
  { id: 3, name: "DIGITAL REALM", image: "/BOARDS/board3.png" },
  { id: 4, name: "RETRO ARCADE", image: "/BOARDS/board4.jpeg" },
];
```

## Helper Functions

### parseGameConfigFromURL()

Parses and validates game configuration from URL parameters:

```typescript
const config = parseGameConfigFromURL(searchParams);
```

**Features:**
- Automatically validates all parameters
- Falls back to defaults for invalid values
- Enforces tournament mode rules (4 players only)
- Validates player count for classic mode (2-4)

### gameConfigToURLParams()

Converts a config object to URL parameters:

```typescript
const params = gameConfigToURLParams(config);
router.push(`/uno?${params}`);
```

### isValidGameConfig()

Validates a configuration object:

```typescript
if (isValidGameConfig(config)) {
  startGame(config);
}
```

### getMapImage() & getMapName()

Get map details by ID:

```typescript
const mapImage = getMapImage(config.mapId);  // "/BOARDS/board1.png"
const mapName = getMapName(config.mapId);    // "NEON CITY"
```

## Usage Examples

### Example 1: Simple Game Initialization

```typescript
import { UnoGameConfig } from '@/components/uno/types/gameConfig';
import { parseGameConfigFromURL } from '@/components/uno/types/configUtils';

export default function UnoGamePage({ searchParams }) {
  const config = parseGameConfigFromURL(new URLSearchParams(searchParams as any));
  
  return (
    <div>
      <GameBoard 
        players={config.numberOfPlayers}
        map={config.mapId}
        isTournament={config.mode === 'tournament'}
      />
    </div>
  );
}
```

### Example 2: Customizing Game Rules Based on Mode

```typescript
function UnoGame({ config }: { config: UnoGameConfig }) {
  const gameRules = useMemo(() => {
    if (config.mode === 'tournament') {
      return {
        players: 4,
        timeLimit: 10, // 10 minutes
        pointsToWin: 500,
        allowDrawFour: true,
        strictRules: true,
      };
    } else {
      return {
        players: config.numberOfPlayers,
        timeLimit: null,
        pointsToWin: 200,
        allowDrawFour: true,
        strictRules: false,
      };
    }
  }, [config]);

  return <GameEngine rules={gameRules} map={config.mapId} />;
}
```

### Example 3: Loading Correct Map/Board

```typescript
import { getMapImage } from '@/components/uno/types/configUtils';

function GameBoard({ config }: { config: UnoGameConfig }) {
  const mapImage = getMapImage(config.mapId);
  
  return (
    <div className="game-board" style={{ backgroundImage: `url(${mapImage})` }}>
      {/* Game content */}
    </div>
  );
}
```

### Example 4: Player Setup

```typescript
function setupPlayers(config: UnoGameConfig) {
  const players = [];
  
  for (let i = 0; i < config.numberOfPlayers; i++) {
    players.push({
      id: i + 1,
      name: `Player ${i + 1}`,
      cards: [],
      score: 0,
      isAI: i > 0, // First player is human, others are AI
    });
  }
  
  return players;
}
```

## Constants

### TOURNAMENT_PLAYER_COUNT
```typescript
const TOURNAMENT_PLAYER_COUNT = 4;
```
Fixed number of players in tournament mode.

### CLASSIC_PLAYER_OPTIONS
```typescript
const CLASSIC_PLAYER_OPTIONS = [2, 3, 4];
```
Available player counts for classic mode.

### DEFAULT_CONFIG
```typescript
const DEFAULT_CONFIG: UnoGameConfig = {
  mode: "classic",
  numberOfPlayers: 2,
  mapId: 1,
  mapName: "NEON CITY",
};
```
Default configuration used when no parameters are provided.

## URL Parameters

When users complete the configuration page, they're redirected to:

```
/uno?mode=classic&players=3&mapId=2&mapName=CYBER%20SPACE
```

Or for tournament mode:

```
/uno?mode=tournament&players=4&mapId=4&mapName=RETRO%20ARCADE
```

## Best Practices

1. **Always use parseGameConfigFromURL()** - It handles validation and defaults
2. **Check mode before applying rules** - Tournament and classic have different constraints
3. **Use TypeScript types** - The UnoGameConfig interface ensures type safety
4. **Handle missing parameters gracefully** - The utility functions provide defaults
5. **Don't modify player count in tournament mode** - It's fixed at 4 players

## Testing

Test your game with different configurations:

```typescript
// Test URLs
/uno?mode=classic&players=2&mapId=1&mapName=NEON%20CITY
/uno?mode=classic&players=3&mapId=2&mapName=CYBER%20SPACE
/uno?mode=classic&players=4&mapId=3&mapName=DIGITAL%20REALM
/uno?mode=tournament&players=4&mapId=4&mapName=RETRO%20ARCADE

// Edge cases (should fall back to defaults)
/uno                                    // Uses DEFAULT_CONFIG
/uno?mode=invalid                       // Uses classic mode
/uno?mode=classic&players=5             // Uses 2 players (default)
/uno?mode=tournament&players=2          // Uses 4 players (enforced)
```

## Questions?

If you have questions about implementing the game configuration, refer to:
- [app/uno/config/page.tsx](../../../app/uno/config/page.tsx) - Configuration UI
- [components/uno/types/gameConfig.ts](./gameConfig.ts) - Type definitions
- [components/uno/types/configUtils.ts](./configUtils.ts) - Helper functions
