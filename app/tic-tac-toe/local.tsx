"use client";
import { useEffect, useState } from 'react';

import { GameCard } from "./components/GameCard";

import XOWinnerScreen from "./components/WinnerScreen";
import Profile from "@/app/uno/components/pofile";

import { XOGameConfig, gameProps, maps } from "./types";
import GameSummary from "./components/GameSummary";

let playerr: PlayerInfo[] = [
	{ PlayerName: "playerX", role: "X", score: 0, index: 0, turn: true, win: false, color: "green" },
	{ PlayerName: "playerO", role: "O", score: 0, index: 1, turn: false, win: false, color: "pink" }
];

type EditedPlayerInfo = Pick<PlayerInfo, "PlayerName" | "score" | "Avatar">

interface PlayersPros {
	pl: EditedPlayerInfo[];
	TurnOf: string;
}


class PlayerInfo {
	Avatar?: string;
	PlayerName: string;
	role: string;
	score: number;
	index: number;
	turn: boolean;
	win: boolean;
	color: string;

	constructor(name: string, role: string, score: number, index: number, turn: boolean, win: boolean, color: string) {
		this.PlayerName = name;
		this.role = role;
		this.score = score;
		this.index = index;
		this.turn = turn;
		this.win = win;
		this.color = color;
	}
}

interface GameInfo {
	GameState: boolean;
	TheWinner: string;

	SetTheWinner(player: PlayerInfo[]): void;
	GetTheWinner(): string;
	ResetSettings(): void;
}

const WinPatterns: number[][] = [
	[0, 1, 2],
	[3, 4, 5],
	[6, 7, 8],
	[0, 3, 6],
	[1, 4, 7],
	[2, 5, 8],
	[0, 4, 8],
	[2, 4, 6]
];

function checkWinner(table: (string | null)[]): (boolean | number[]) {
	let i;
	for (i = 0; i < WinPatterns.length; i++) {
		let pattern = WinPatterns[i];
		const a: number = pattern[0];
		const b: number = pattern[1];
		const c: number = pattern[2];

		if ((table && table[a] !== null) && (table[a] === table[b] && table[a] === table[c]))
			return WinPatterns[i];
	}
	return false;
}

function checkDraw(table: (null | string)[]): boolean {
	let i;
	let counter = 0;
	for (i = 0; i < table.length; i++) {
		if (table[i] === null)
			counter++;
	}

	if (!counter)
		return true;
	return false;
}

interface GameInfoPros {
	game: gameProps;
}

function GameInfo({ game }: GameInfoPros) {
	const TextStyle = `text-lg font-bold text-center text-white`;
	const ParentDiv = `	w-[420px] h-[70px]
	flex  space-between justify-center items-center
	size
	`;

	const SharedStyle = `w-[33.3%] flex flex-col  items-center justify-center  h-full ${TextStyle}`;

	return (
		<div className={ParentDiv}>
			<div className={SharedStyle}>
				<p > {game.Player?.playerName} </p>
				<p> {game.Player?.gamesWon} </p>
			</div>
			<div className={SharedStyle}>
				<p> Ties </p>
				<p>{game.Player?.gamesTied}</p>
			</div>
			<div className={SharedStyle}>
				<p> {game.Oponent?.playerName} </p>
				<p> {game.Oponent?.gamesWon} </p>
			</div>
		</div>
	)
}


interface BoardProps {
	setgameState: React.Dispatch<React.SetStateAction<gameProps>>;
	gameState: gameProps;
	config: XOGameConfig;
}

export function Board({ setgameState, gameState, config }: BoardProps) {
	let winPatern: (boolean | number[]) = true;

	function catchClick2(idn: number): void {
		if (idn === 9) {
			gameState?.board?.fill(null);
			return;
		}

		if (gameState.message?.includes("Winner") || gameState?.board![idn]) return;

		if (gameState.board && gameState?.board[idn] === null) {
			gameState.gameState = true;
			const pSymbol = gameState.Player?.ItsMyturn ? gameState.Player.symbol : gameState.Oponent?.symbol;
			gameState.board[idn] = pSymbol as ('X' | 'O' | null);
		}

		if (gameState && checkWinner(gameState.board!)) {
			winPatern = checkWinner(gameState.board!);
			gameState.gameState = false;
		}
		else if (gameState.gameState && checkDraw(gameState.board!)) {
			gameState.gameState = false;
			gameState.message = "It's a draw!";
		}

		if (gameState.gameState && gameState.Player && gameState.Oponent) {
			gameState.Player.ItsMyturn = !(gameState.Player.ItsMyturn);
			gameState.Oponent.ItsMyturn = !(gameState.Oponent.ItsMyturn);
		}
		const overMsg = !gameState.gameState ? `Game Over! Winner: ${!gameState.Player?.ItsMyturn ? gameState.Player?.symbol : gameState.Oponent?.symbol}` : `Turn of : ${gameState.Player?.ItsMyturn ? gameState.Player.symbol : gameState.Oponent?.symbol}`;
		const newGameState = {
			...gameState,
			board: gameState.board,
			Player: gameState.Player,
			Oponent: gameState.Oponent,
			gameState: gameState.gameState,
			message: overMsg
		};
		setgameState(newGameState);
	}

	return (
		<div className="relative z-10 grid grid-cols-3 gap-1 p-10 [perspective:500px] ">
			{gameState.board?.map((cellValue, index) => {

				let finalImage = "/tic-tac-toe/backCard.png";
				let color = "default";
				if (cellValue) {
					if (gameState.Player?.symbol === cellValue && gameState.Player?.color) color = gameState.Player.color;
					else if (gameState.Oponent?.symbol === cellValue && gameState.Oponent?.color) color = gameState.Oponent.color;
					finalImage = `/tic-tac-toe/${cellValue}${color}.png`;
				}

				return (
					<GameCard
						key={index}
						index={index}
						value={cellValue}
						finalImage={finalImage}
						onClick={catchClick2}
						bgColor={color}
					/>
				);
			})}
		</div>
	)
}

interface BodyProps {
	config: XOGameConfig;
}

export function Local({ config }: BodyProps) {

	let game: gameProps = {
		type: 'game_start',
		Player: {
			playerName: playerr[0].PlayerName,
			playerId: playerr[0].PlayerName,
			playerStatus: "online",
			color: playerr[0].color,
			symbol: playerr[0].role,
			gamesWon: 0,
			gamesLost: 0,
			gamesTied: 0,
			gamesPlayed: 0,
			ItsMyturn: true
		},
		Oponent: {
			playerName: playerr[1].PlayerName,
			playerId: playerr[1].PlayerName,
			playerStatus: "online",
			color: playerr[1].color,
			symbol: playerr[1].role,
			gamesWon: 0,
			gamesLost: 0,
			gamesTied: 0,
			gamesPlayed: 0,
			ItsMyturn: false,
		},
		board: Array(9).fill(null),
		winner: null,
		gameState: false,
		message: "Game Started"
	};

	const [gameState, setgameState] = useState<gameProps>(game);

	const ParendDiv = `	w-[50%] h-[50%] 
					rounded-lg
					relative z-10 
					flex flex-col items-center justify-center`;

	const LargeScreen = `w-full h-full flex justify-around`;

	const ProfileDivStyle = `flex justify-evenly items-based w-[80%]`;
	const TextStyle = `text-lg font-bold text-center  text-[#ffffff] z-10`;
	const BoardStyle = `flex justify-center items-center`;

	const InfoStyle = `sm:w-full sm:h-[20%] w-full h-[15%] flex justify-center items-center mt-4`;

	return (
		<div style={{ backgroundImage: `url(${maps.find((m) => m.id === config.map)?.image})` }} className="h-screen w-screen flex flex-col items-center justify-center bg-cover bg-center p-4">
			<div style={{ backgroundImage: `url(${maps.find((m) => m.id === config.map)?.image})` }} className="absolute inset-0 bg-cover bg-center scale-110">
			</div>

			{gameState.gameState || gameState.board?.every(cell => cell === null) ?

				<div className={ParendDiv}>
					<div className={ProfileDivStyle}>
						<Profile avatar={"assets/logo.png"} active={gameState.Player?.ItsMyturn!} name={gameState.Player?.playerName!}></Profile>
						<div className={TextStyle}>
							<p> {gameState.gameState ? gameState.message : "Game Started"} </p>
						</div>
						<Profile avatar={"assets/logo.png"} active={gameState.Oponent?.ItsMyturn!} name={gameState.Oponent?.playerName!}></Profile>
					</div>
					<div>
						<div className={BoardStyle}>
							< Board setgameState={setgameState} config={config} gameState={gameState} />
						</div>
					</div>
					<div className={InfoStyle}>
						<GameInfo game={gameState} />
					</div>
				</div>
				:
				<XOWinnerScreen winnerIndex={0}
					winnerName={gameState.message?.includes("X") ? gameState.Player?.playerName || "" : gameState.Oponent?.playerName || ""}
					youWon={true}
					config={config}
				></XOWinnerScreen>
			}

		</div>
	)
}
