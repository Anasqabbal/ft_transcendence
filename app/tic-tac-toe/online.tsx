"use client";
import React, { useEffect, useState, useRef, RefObject } from "react";

import { io, Socket } from "socket.io-client";
import { ServerToClientEvents, ClientToServerEvents, gameProps, XOGameConfig, maps } from "./types";
import { GamePayloadSchema } from "./ttt-schemas";

import TicTacToe from "./page";
import { GameCard } from "./components/GameCard";

import Profile from "@/app/uno/components/pofile";
import Queueing from "./components/Queueing";
import XOWinnerScreen from "./components/WinnerScreen";

import { useUserStore } from '@/store/useUserStore';
import { UserState } from "@/store/useUserStore";
import AlreadyInQueue from "./components/alreadyInQueue";
import AlreadyPlaying from "./components/alreadyPlaying";

let socket: Socket;


interface GameStartProps {
    game: gameProps;
    socketRef: RefObject<Socket | null>;
    setGameState: React.Dispatch<React.SetStateAction<gameProps>>;
    config: XOGameConfig;
}

function GameStart({ game, socketRef, setGameState, config }: GameStartProps): React.ReactElement {

    const [isFlipped, setIsFlipped] = useState(false);

    const handleSquareClick = (index: number) => {
        if (game.board && game.board[index] !== null || (!game.Player?.ItsMyturn) || (!game.gameState)) return;
        if (!socketRef.current) return;

        const payload = {
            type: "make_move",
            roomId: game.roomId,
            index: index,
            Player: game.Player,
            Oponent: game.Oponent,
            board: game.board
        };
        const validation = GamePayloadSchema.safeParse(payload);
        if (!validation.success) {
            console.error("Zod Validation Failed before emit:", validation.error.flatten());
        }

        socketRef.current.emit("make_move", payload);
        setIsFlipped(true);
    };

    return (
        <div style={{ backgroundImage: `url(${maps.find((m) => m.id === config.map)?.image})` }} className="h-screen w-screen flex flex-col items-center justify-center bg-cover bg-center p-4">

            <div style={{ backgroundImage: `url(${maps.find((m) => m.id === config.map)?.image})` }} className="absolute inset-0 bg-cover bg-center blur-sm scale-110">
            </div>
            <div className="flex justify-between w-[320px]">
                <Profile avatar={game.Player?.imgUrl || "assets/logo.png"} active={game.Player?.ItsMyturn!} name={game.Player?.playerName!}></Profile>
                <Profile avatar={game.Oponent?.imgUrl || "assets/logo.png"} active={game.Oponent?.ItsMyturn!} name={game.Oponent?.playerName!}></Profile>
            </div>
            <div className="relative z-10 grid grid-cols-3 gap-1 p-10 [perspective:500px] ">
                {game.board?.map((cellValue, index) => {

                    let finalImage = "/tic-tac-toe/backCard.png";
                    let color = "default";
                    if (cellValue) {
                        if (game.Player?.symbol === cellValue) color = game.Player.color || "default";
                        else if (game.Oponent?.symbol === cellValue) color = game.Oponent.color || "default";
                        finalImage = `/tic-tac-toe/${cellValue}${color}.png`;
                    }

                    return (
                        <GameCard
                            key={index}
                            index={index}
                            value={cellValue}
                            finalImage={finalImage}
                            onClick={handleSquareClick}
                            bgColor={color}
                        />
                    );
                })}
            </div>
        </div>
    );
}

interface FindOponentProps {
    game: gameProps;
    config: XOGameConfig,
    socketRef1?: RefObject<Socket | null>;
}

export function FindOponent({ game, config, socketRef1 }: FindOponentProps): React.ReactElement {

    const [gameState, setGameState] = useState<gameProps>(game);
    const [loadingElapsed, setLoadingElapsed] = useState(0);

    const backupSocketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);
    const socketRef = socketRef1 || backupSocketRef;
    const hasJoined = useRef(false);

    useEffect(() => {
        if (!socketRef.current) return;
        const socket = socketRef.current;

        if (!hasJoined.current) {
            if (gameState.type !== 'game_start') {
                socket.emit("join_game", gameState);
            }
            hasJoined.current = true;
        }

        socket.on("waiting", (raw: unknown) => {
            const rawData = raw as gameProps;
            if (rawData.Player && (!rawData.Player.imgUrl || rawData.Player.level === undefined)) {
                rawData.Player = {
                    ...rawData.Player,
                    level: rawData.Player.level || 1,
                    points: rawData.Player.points || 0,
                    winRate: rawData.Player.winRate || 0,
                    rank: rawData.Player.rank || 1,
                    imgUrl: rawData.Player.imgUrl || "/assets/logo.png"
                };
            }
            const result = GamePayloadSchema.safeParse(rawData);
            if (!result.success) {
                console.error("[INCOMING] [waiting] invalid payload", JSON.stringify(result.error.flatten(), null, 2), "Raw data:", rawData);
                return;
            }
            setGameState(result.data);
        });

        socket.on("game_start", (raw: unknown) => {
            const rawData = raw as gameProps;
            if (rawData.Oponent && (!rawData.Oponent.imgUrl || rawData.Oponent.level === undefined)) {
                rawData.Oponent = {
                    ...rawData.Oponent,
                    level: rawData.Oponent.level || 1,
                    points: rawData.Oponent.points || 0,
                    winRate: rawData.Oponent.winRate || 0,
                    rank: rawData.Oponent.rank || 1,
                    imgUrl: rawData.Oponent.imgUrl || "/assets/logo.png"
                };
            }
            if (rawData.Player && (!rawData.Player.imgUrl || rawData.Player.level === undefined)) {
                rawData.Player = {
                    ...rawData.Player,
                    level: rawData.Player.level || 1,
                    points: rawData.Player.points || 0,
                    winRate: rawData.Player.winRate || 0,
                    rank: rawData.Player.rank || 1,
                    imgUrl: rawData.Player.imgUrl || "/assets/logo.png"
                };
            }

            const result = GamePayloadSchema.safeParse(rawData);
            if (!result.success) {
                console.error("[INCOMING] [game_start] invalid payload", result.error.flatten(), "Raw data:", rawData);
                return;
            }
            setGameState(result.data);
        });

        socket.on("make_move", (raw: unknown) => {
            const result = GamePayloadSchema.safeParse(raw);
            if (!result.success) {
                console.error("[INCOMING] [make_move] invalid payload", result.error.flatten(), "Raw data:", raw);
                return;
            }
            setGameState(result.data);
        });

        socket.on("opponent_disconnected", (raw: unknown) => {
            const result = GamePayloadSchema.safeParse(raw);
            if (!result.success) {
                console.error("[INCOMING] [opponent_disconnected] invalid payload", result.error.flatten(), "Raw data:", raw);
                return;
            }
            setGameState(result.data);
        });

        socket.on("reconnect", (raw: unknown) => {
            const result = GamePayloadSchema.safeParse(raw);
            if (!result.success) {
                console.error("[INCOMING] [reconnect] invalid payload", result.error.flatten(), "Raw data:", raw);
                return;
            }
            setGameState({
                ...result.data,
                type: 'game_start',
            });
        });

        socket.on("search_canceled", (raw: unknown) => {
            const result = GamePayloadSchema.safeParse(raw);
            if (!result.success) {
                console.error("[INCOMING] [search_canceled] invalid payload", result.error.flatten(), "Raw data:", raw);
                return;
            }
            setGameState({
                ...result.data,
                type: "idle",
            });
        });

        socket.on("AlreadyInQueue", (raw: unknown) => {
            const result = GamePayloadSchema.safeParse(raw);
            if (!result.success) {
                console.error("[INCOMING] [AlreadyInQueue] invalid payload", result.error.flatten(), "Raw data:", raw);
                return;
            }
            setGameState({
                ...result.data,
                type: "AlreadyInQueue",
                Player: { ...result.data.Player!, playerStatus: 'AlreadyInQueue' }
            });
        });

        socket.on("AlreadyInGame", (raw: unknown) => {
            const result = GamePayloadSchema.safeParse(raw);
            if (!result.success) {
                console.error("[INCOMING] [AlreadyInGame] invalid payload", result.error.flatten(), "Raw data:", raw);
                return;
            }
            setGameState({
                ...result.data,
                ...result.data,
                type: "AlreadyInGame",
                Player: { ...result.data.Player!, playerStatus: 'AlreadyInGame' }
            });
        });

        return () => {
            socket.off("waiting");
            socket.off("game_start");
            socket.off("make_move");
            socket.off("opponent_disconnected");
            socket.off("reconnect");
            socket.off("search_canceled");
            socket.off("AlreadyInQueue");
            socket.off("AlreadyInGame");
        };
    }, [socketRef]);

    function handleOncancelQueue() {

        (socketRef.current && socketRef.current.emit("cancel_search", gameState));
    }

    function AlreadyInQueueButton() {
        let newGameState: gameProps =
        {
            ...gameState,
            type: 'idle',
            Player: { ...gameState.Player!, playerStatus: 'online' }
        }
        setGameState(newGameState);
    }

    return (
        <div className="h-screen  flex  items-center justify-center bg-black">
            {(gameState.type === 'waiting') &&
                <Queueing loadingElapsed={loadingElapsed} config={config} onCancel={handleOncancelQueue} />}
            {((gameState.type === 'game_start') || (gameState.type === 'make_move')) &&
                <GameStart game={gameState} socketRef={socketRef} setGameState={setGameState} config={config} />}
            {(gameState.type === 'opponent_disconnected') &&
                <div> Opponent Disconnected </div>}
            {(gameState.type === 'gameDone' || gameState.type === 'opponent_disconnected') &&
                <XOWinnerScreen winnerIndex={0} config={config} youWon={gameState.message?.includes(gameState.Player?.symbol!) || gameState.message?.includes("You win") || false} />}
            {gameState.type == 'AlreadyInQueue' &&
                <AlreadyInQueue onCancel={AlreadyInQueueButton} />}
            {(gameState.type === 'search_canceled' || gameState.type === 'idle') &&
                <TicTacToe />}
            {gameState.type == 'AlreadyInGame' &&
                <AlreadyPlaying onCancel={AlreadyInQueueButton} />}
        </div>
    )
}
