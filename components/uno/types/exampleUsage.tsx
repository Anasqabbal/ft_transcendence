'use client';

import { useEffect, useState } from 'react';
import { UnoGameConfig } from './gameConfig';
import { parseGameConfigFromURL, getMapImage } from './configUtils';

interface GamePageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export function ExampleUnoGamePage({ searchParams }: GamePageProps) {
  const config = parseGameConfigFromURL(new URLSearchParams(searchParams as any));

  return (
    <div>
      <h1>UNO - {config.mode.toUpperCase()} MODE</h1>
      <GameSetup config={config} />
    </div>
  );
}

function GameSetup({ config }: { config: UnoGameConfig }) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    const initialPlayers = createPlayers(config.numberOfPlayers);
    setPlayers(initialPlayers);
  }, [config]);

  const startGame = () => {
    console.log('Starting game with config:', config);
    setGameStarted(true);
  };

  if (gameStarted) {
    return <GameBoard config={config} players={players} />;
  }

  return (
    <div>
      <h2>Game Setup</h2>
      <div>
        <p><strong>Mode:</strong> {config.mode}</p>
        <p><strong>Players:</strong> {config.numberOfPlayers}</p>
        <p><strong>Arena:</strong> {config.mapName}</p>
      </div>
      <button onClick={startGame}>Start Game</button>
    </div>
  );
}

interface Player {
  id: number;
  name: string;
  cards: any[];
  score: number;
}

function GameBoard({ config, players }: { config: UnoGameConfig; players: Player[] }) {
  const mapImage = getMapImage(config.mapId);

  const gameRules = getGameRules(config);

  return (
    <div
      className="game-board"
      style={{
        backgroundImage: `url(${mapImage})`,
        backgroundSize: 'cover',
        minHeight: '100vh'
      }}
    >
      <GameInfo config={config} rules={gameRules} />
      <PlayerArea players={players} />
      <DeckArea />
      <DiscardPile />
    </div>
  );
}

interface GameRules {
  drawStackingAllowed: boolean;
  jumpInAllowed: boolean;
  sevenOSwap: boolean;
  timeLimit: number | null;
  pointsToWin: number;
  penaltyForCalling: boolean;
}

function getGameRules(config: UnoGameConfig): GameRules {
  if (config.mode === 'tournament') {
    return {
      drawStackingAllowed: false,
      jumpInAllowed: false,
      sevenOSwap: false,
      timeLimit: 10,
      pointsToWin: 500,
      penaltyForCalling: true,
    };
  } else {
    return {
      drawStackingAllowed: true,
      jumpInAllowed: true,
      sevenOSwap: true,
      timeLimit: null,
      pointsToWin: 200,
      penaltyForCalling: false,
    };
  }
}

function createPlayers(numberOfPlayers: number): Player[] {
  const players: Player[] = [];

  players.push({
    id: 1,
    name: 'You',
    cards: [],
    score: 0,
  });

  for (let i = 2; i <= numberOfPlayers; i++) {
    players.push({
      id: i,
      name: `CPU ${i - 1}`,
      cards: [],
      score: 0,
    });
  }

  return players;
}

interface GameState {
  config: UnoGameConfig;
  players: Player[];
  currentPlayerIndex: number;
  deck: any[];
  discardPile: any[];
  direction: 'clockwise' | 'counterclockwise';
  gameStartTime: number;
  gameEndTime: number | null;
}

function useGameState(config: UnoGameConfig) {
  const [gameState, setGameState] = useState<GameState>({
    config,
    players: createPlayers(config.numberOfPlayers),
    currentPlayerIndex: 0,
    deck: [],
    discardPile: [],
    direction: 'clockwise',
    gameStartTime: Date.now(),
    gameEndTime: null,
  });

  useEffect(() => {
    if (config.mode === 'tournament') {
      const timeLimit = 10 * 60 * 1000;
      const timer = setTimeout(() => {
        endGameDueToTimeLimit();
      }, timeLimit);

      return () => clearTimeout(timer);
    }
  }, [config.mode]);

  const endGameDueToTimeLimit = () => {
    console.log('Game ended due to time limit');
    setGameState(prev => ({
      ...prev,
      gameEndTime: Date.now(),
    }));
  };

  return [gameState, setGameState] as const;
}

function GameInfo({ config, rules }: { config: UnoGameConfig; rules: GameRules }) {
  return (
    <div className="game-info">
      <h3>{config.mode === 'tournament' ? '🏆 TOURNAMENT' : '🎮 CLASSIC'}</h3>
      <div>
        <span>Players: {config.numberOfPlayers}</span>
        <span>Arena: {config.mapName}</span>
        {rules.timeLimit && <span>Time Limit: {rules.timeLimit} min</span>}
        <span>Points to Win: {rules.pointsToWin}</span>
      </div>
    </div>
  );
}

function GameFeatures({ config }: { config: UnoGameConfig }) {
  const isTournament = config.mode === 'tournament';

  return (
    <div>

      {isTournament && <TournamentLeaderboard />}


      {!isTournament && <CasualStats />}


      {config.numberOfPlayers === 2 && <TwoPlayerLayout />}
      {config.numberOfPlayers === 3 && <ThreePlayerLayout />}
      {config.numberOfPlayers === 4 && <FourPlayerLayout />}
    </div>
  );
}

function PlayerArea({ players }: { players: Player[] }) { return <div>Players: {players.length}</div>; }
function DeckArea() { return <div>Deck</div>; }
function DiscardPile() { return <div>Discard Pile</div>; }
function TournamentLeaderboard() { return <div>Leaderboard</div>; }
function CasualStats() { return <div>Stats</div>; }
function TwoPlayerLayout() { return <div>2 Player Layout</div>; }
function ThreePlayerLayout() { return <div>3 Player Layout</div>; }
function FourPlayerLayout() { return <div>4 Player Layout</div>; }
