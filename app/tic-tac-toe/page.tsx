"use client"

import React, { useState, useRef, useEffect } from 'react';
import { Local } from './local'
import { FindOponent } from './online';

import XOConfig from "./components/XOConfig";
import { XOGameConfig, maps, gameProps, playerProps, colors } from "./types";
import { ServerToClientEvents, ClientToServerEvents } from "./types";
import { io, Socket } from "socket.io-client";

interface GameMode {
	LocalOrOnline: (string | null);
}


let selectedPlayer: playerProps = {
	playerName: "DefaultPlayerAtPage.tsx",
	playerId: "12345",
	playerStatus: "online",
	color: "selected",
	symbol: "X",
	gamesWon: 0,
	gamesLost: 0,
	gamesTied: 0,
	gamesPlayed: 0,
	level: 1,
	points: 0,
	winRate: 0,
	rank: 1,
	imgUrl: "/assets/logo.png"
}

export default function TicTacToe() {

	const [config, setConfig] = useState<XOGameConfig | null>(null);
	const [initialGameState, setInitialGameState] = useState<gameProps | null>(null);
	const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);

	function handleOnstart(selectedConfig: XOGameConfig) {
		setConfig(selectedConfig);
	}

	let game: gameProps = {
		type: 'waiting',
		Player: {
			...selectedPlayer,
			color: config?.color || "pink",
		},
		board: [null, null, null, null, null, null, null, null, null],
		message: "searching for opponent",
		gameState: false,
	};

	useEffect(() => {
		if (!socketRef.current) {
			const wsUrl = typeof window !== 'undefined'
				? `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`
				: '';

			socketRef.current = io(wsUrl, {
				path: '/tictactoe-socket/',
				autoConnect: true
			});

			socketRef.current.on("connect", () => {
				socketRef.current?.emit("check_status", game);
			});

			socketRef.current.on("game_start", (data: gameProps) => {
				setConfig((prevConfig: XOGameConfig | null) => {
					if (!prevConfig) {
						const autoConfig: XOGameConfig = {
							gameType: "online",
							map: 1,
							color: (data.Player?.color || "pink") as "pink" | "yellow" | "violet" | "green"
						};
						setInitialGameState(data);
						return autoConfig;
					}
					return prevConfig;
				});
			});

			socketRef.current.on("AlreadyInGame", (data: gameProps) => {
				setConfig((prevConfig: XOGameConfig | null) => {
					if (!prevConfig) {
						const autoConfig: XOGameConfig = {
							gameType: "online",
							map: 1,
							color: (data.Player?.color || "pink") as "pink" | "yellow" | "violet" | "green"
						};
						setInitialGameState(data);
						return autoConfig;
					}
					return prevConfig;
				});
			});
		}

		return () => {
			if (socketRef.current) {
				socketRef.current.disconnect();
				socketRef.current = null;
			}
		};
	}, []);

	if (!config) return <XOConfig onStart={handleOnstart} />;
	const ImgUrl = maps.find((m) => m.id === config.map)?.image || "/BOARDS/board1.png";

	return (
		<div>
			{(config.gameType === "offline") && <Local config={config} />}
			{(config.gameType === "online") && <FindOponent game={initialGameState || game} config={config} socketRef1={socketRef} />}
		</div>
	);
}
