"use client";

import { useState, useEffect, useRef } from "react";

import { socket } from "./network/socket";
import Deck from "./components/Deck";
import DiscardPile from "./components/DiscardPile";

import Hand from "./components/Hand";
import { Card, Color, UnoGameConfig, ClientGameState, maps, positionsByCount, Phase} from "@/app/uno/logic/types";
import { ColorPicker } from "./components/coloPicker";
import UnoConfig from "./components/UnoConfig";
import Board from "./components/Board";
import WinnerScreen from "./components/winnerScreen";
import  UnoButton from "./components/UnoButton";
import ExitButton from "./components/ExitButton";
import  TurnRing  from "./components/Turnring";
import { ClientGameStateSchema } from "./logic/scheemas";

export default function Game() {
  const [gameState, setGameState] = useState<ClientGameState | null>(null);
  const [config, setConfig] = useState<UnoGameConfig | null>(null);
  const [loadingElapsed, setLoadingElapsed] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [countdown, setCountdown] = useState(0);
  const phaseRef = useRef(phase);
  const configRef = useRef<UnoGameConfig | null>(null);
  const [turnTimer, setturnTimer] = useState<number>(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    let timer: number | undefined;
    if (phase === "queue") {
      setLoadingElapsed(0);
      timer = window.setInterval(() => {
        setLoadingElapsed((s: number) => s + 1);
      }, 1000);
    }
    return () => {
      if (timer !== undefined) clearInterval(timer);
    };
  }, [phase]);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }
    const onGameUpdate = (data: unknown) => {
      const result = ClientGameStateSchema.safeParse(data);
      if(!result.success) return;
      const state = result.data;
      setGameState(state);
      setPhase("playing");
      if (!configRef.current) {
        setConfig({
          gameType: "online",
          players: state.players.length,
          map: state.me.map,
        });
      }
    };
    const onMatched = (countDown: number) => {
      setCountdown(countDown);
      setLoadingElapsed(0);
      setPhase("matched");
    };
    const onQueueError = () => {
      setPhase("alreadyinqueue");
    };
    const onQueueError1 = () => {
      setPhase("alreadyplaying");
    };
    const onConnect = () => {
      if (!socket.recovered) {
          socket.emit("game:check");
      }
    };
    const onRestore = () => {
      socket.emit("game:rejoin");
    };
    const onTurnTimer = (seconds: number) => {
      setturnTimer(seconds);
    };
  

    if (socket.connected) {
        socket.emit("game:check");
    }

    socket.on("connect", onConnect);
    socket.on("game:restore", onRestore);
    socket.on("game:update", onGameUpdate);
    socket.on("queue:matched", onMatched);
    socket.on("queue:alreadyInQueue", onQueueError);
    socket.on("queue:alreadyPlaying", onQueueError1);
    socket.on("turn:timer", onTurnTimer);
    socket.on("connect_error", (err) => {
      if (err.message === "Invalid or expired token" || err.message === "Not authenticated") {
        window.location.href = "/user-m";
      }
    });

    return () => {
      socket.off("connect", onConnect);
      socket.off("game:restore", onRestore);
      socket.off("game:update", onGameUpdate);
      socket.off("queue:matched", onMatched);
      socket.off("queue:alreadyInQueue", onQueueError);
      socket.off("queue:alreadyPlaying", onQueueError1);
      socket.off("turn:timer", onTurnTimer);
      socket.off("connect_error");
    };
  }, []);

  useEffect(() => {
    return () => {
      const currentPhase = phaseRef.current;
      if (currentPhase === "queue" || currentPhase === "matched") {
        socket.emit("queue:leave");
      }
    };
  }, []);

  useEffect(() => {
    if (!config) return;
    if (config.gameType !== "online") return;
    if (phase === "playing") return;

    const joinQueue = () => {
      setPhase("queue");
      socket.emit("queue:join", config);
    };

    if (socket.connected) {
      joinQueue();
    } else {
      socket.once("connect", joinQueue);
    }

    return () => {
      socket.off("connect", joinQueue);
    };
  }, [config,]);

  function handleOncancelQueue() {
    setPhase("idle");
    setConfig(null);
    socket.emit("queue:leave");
  }

  function handleOncancelAlreadyInQueue() {
    setPhase("idle");

    setConfig(null);
  }

  function handleOnstart(selectedConfig: UnoGameConfig) {
    setConfig(selectedConfig);
  }

  function handlePlayCard(card: Card, index: number) {
    if (!gameState || !socket.connected) return;
    if (gameState.currentPlayerIndex !== gameState.me.playerIndex) return;

    socket.emit("game:playCard", { card, index });
  }

  function drawCard() {
    if (!gameState || !socket.connected) return;
    if (gameState.currentPlayerIndex !== gameState.me.playerIndex) return;

    socket.emit("game:drawCard");
  }

  function handleChooseColor(color: Color) {
    if (!gameState?.pendingWild || !socket.connected) return;
    if (gameState.pendingWild.playerIndex !== gameState.me.playerIndex) return;

    socket.emit("game:chooseColor", { color });
  }

  function onClickButton() {
    if (!gameState || !socket.connected) return;
    if (gameState.currentPlayerIndex !== gameState.me.playerIndex) return;

    socket.emit("game:unoCall");
  }

  if (config?.gameType === "offline") {
    const selectedMap = maps.find((m) => m.id === config.map);
    if (selectedMap) {
      return (
        <Board
          playersSize={config.players}
          map={selectedMap.image}
          config={config}
          avatar={"/assets/gojo.jpeg"}
        />
      );
    }
  }

  if (!gameState) {
    return (
      <UnoConfig
        loadingElapsed={loadingElapsed}
        onStart={handleOnstart}
        phase={phase}
        oncancelQueue={handleOncancelQueue}
        countdown={countdown}
        oncancelalreadyInQueue={handleOncancelAlreadyInQueue}
      />
    );
  }

  if (!config) return null;

  const myPlayerIndex = gameState.players.findIndex(
    (p) => p.socketId === socket.id
  );

  const selectedMapo = maps.find((m) => m.id === gameState.me.map);

  return (
    <div className="fixed inset-0 bg-black">
      <div
        className="relative h-screen bg-cover bg-center"
        style={{ backgroundImage: `url(${selectedMapo?.image})` }}
      >
        {gameState.winnerIndex === null && (
          <ExitButton online={true} config={config} socket={socket} />
        )}

<div
  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
>

  <div
    className="absolute pointer-events-none"
    style={{ inset: "-4vmin",  transform: "translateX(4%)" }}
  >
    <TurnRing
      currentPlayerIndex={gameState.currentPlayerIndex}
      myPlayerIndex={gameState.me.playerIndex}
      totalPlayers={gameState.players.length}
      color={gameState.currentColor}
      timerProgress ={turnTimer/10}
    />
  </div>


  <div
    className="flex flex-row items-center"
    style={{ gap: "clamp(0.5rem, 2vmin, 4rem)" }}
  >
    <Deck
      onDraw={drawCard}
      currentcolor={gameState.currentColor}
    />
    <DiscardPile
      topCard={gameState.discardTop}
      color={gameState.currentColor}
    />
    <UnoButton
      onClickButton={onClickButton}
      currentcolor={gameState.currentColor}
    />
  </div>
</div>


        <div className="absolute inset-0 z-10 overflow-visible">
        {gameState.players.map((player, index) => {
          const positions = positionsByCount[gameState.players.length];
          const myIndex = gameState.me.playerIndex;
          const relativeIndex =
            (index - myIndex + gameState.players.length) %
            gameState.players.length;
          const position = positions[relativeIndex];
          const isMyHand = index === myIndex;

          const cardsForHand = isMyHand
            ? gameState.me.hand
            : Array.from({ length: player.handCount }, () => ({
                color: "wild" as const,
                type: "wild" as const,
                hidden: true,
              }));

              const handPositionClasses =
              position === "left"
                ? `top-1/2 -translate-y-1/2 rotate-90 origin-center left-[var(--hand-edge-margin)] -translate-x-1/2`
                : position === "right"
                ? `top-1/2 -translate-y-1/2 -rotate-90 origin-center right-[var(--hand-edge-margin)] translate-x-1/2`
                : position === "top"
                ? `top-0 left-1/2 -translate-x-1/2 rotate-180  `
                : position === "bottom"
                ? `bottom-0 left-1/2 -translate-x-1/2  `
                : "";

            return (
              <div
              key={player.userId}
              className={`absolute flex overflow-visible ${handPositionClasses} ${player.permanentlyDisconnected ? "grayscale opacity-50" : ""}`}
              >
                <Hand
                  cards={cardsForHand}
                  position={position}
                  hidden={!isMyHand}
                  onCardClick={isMyHand ? handlePlayCard : undefined}
                  active={
                    isMyHand
                      ? myIndex === gameState.currentPlayerIndex
                      : index === gameState.currentPlayerIndex
                  }
                  name={player.UserName}
                  avatar={player.avatar}

                />
              </div>
            );
        })}
      </div>


        {gameState.pendingWild &&
          gameState.pendingWild.playerIndex === gameState.me.playerIndex && (
            <ColorPicker onSelect={handleChooseColor} />
          )}


        {gameState.winnerIndex !== null && (
          <WinnerScreen
            winnerIndex={gameState.winnerIndex}
            winnerName={
              gameState.players[gameState.winnerIndex]?.UserName || "Unknown"
            }
            youWon={gameState.winnerIndex === myPlayerIndex}
            config={config}
          />
        )}
      </div>
    </div>
  );
}
