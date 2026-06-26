"use client";

import React, { useEffect, useState } from "react";
import Hand from "./Hand";
import Deck from "./Deck";
import DiscardPile from "./DiscardPile";

import { createDeck, shuffle } from "@/app/uno/logic/deck";
import { dealCards } from "@/app/uno/logic/dealcards";
import { validCard } from "@/app/uno/logic/playcard";
import { nextPlayerIndex } from "@/app/uno/logic/playcard";
import { ColorPicker } from "./coloPicker";
import { positionsByCount, UnoGameConfig, Card as CardInterface, Color, GameState, Player } from "@/app/uno/logic/types";
import WinnerScreen from "./winnerScreen";
import ExitButton from "./ExitButton";
import OffTurnRing from "./OffTurnRing";

interface BoardProps {
  playersSize:number;
  map:string
  config: UnoGameConfig;
  avatar:string | null | undefined;
}

export default function Board({playersSize, map, config, avatar}:BoardProps) {

  const [gamestate, setgamestate] = useState<GameState | null>(null);

  useEffect(() => {
    const newDeck = createDeck();
    let firstCard: CardInterface;
    while (true) {
      firstCard = newDeck.pop()!;
      if (firstCard.type === 'number')
        break;

      newDeck.push(firstCard);
      shuffle(newDeck);
    }
    const newDiscardPile = [firstCard];
    const newplayers = dealCards(newDeck, playersSize);
    setgamestate({ players: newplayers, deck: newDeck, discardPile: newDiscardPile, currentPlayerIndex: 0, direction: 1, current_color: firstCard.color, pendingWild: null, turn_counter: 0, winnerIndex: null });
  }, []);

  function checkValidDeck(playerHand: CardInterface[]): boolean {
    for (let x = 0; x < playerHand.length; x++) {
      if (validCard(playerHand[x], gamestate?.discardPile[gamestate.discardPile.length - 1]!, gamestate?.current_color!))
        return (true);
    }
    return false;
  }

  function checkWin(players: Player[], index: number): number | null {
    return players[index].hand.length === 0 ? index : null;
  }

  function refillDeckIfEmpty(gamestate: GameState): void {
    setgamestate(prev => {
      if (!prev || prev.deck.length > 0) return prev;

      let newDeck = [...prev.deck];
      let newDiscardPile = [...prev.discardPile];
      const currentplayerHand = [...prev.players[prev.currentPlayerIndex].hand]

      const firstCard = newDiscardPile.pop()!;
      newDeck = shuffle(newDiscardPile);
      newDiscardPile = [firstCard];

      return {
        ...prev,
        discardPile: newDiscardPile,
        deck: newDeck,
        current_color: firstCard.color,
      }
    })
  }
  function drawCard() {
    if (gamestate && !checkValidDeck(gamestate.players[gamestate.currentPlayerIndex].hand) && gamestate.currentPlayerIndex === 0 && gamestate.winnerIndex === null) {
      setgamestate(prev => {
        if (!prev) return prev;
        let newDeck = [...prev.deck];
        let newDiscardPile = [...prev.discardPile];
        const currentplayerHand = [...prev.players[prev.currentPlayerIndex].hand]

        refillDeckIfEmpty(prev);

        const drawCard = newDeck.pop()!;
        currentplayerHand.push(drawCard);
        const updatePlayers = prev.players.map((player, index) =>
          index === prev.currentPlayerIndex ? { ...player, hand: currentplayerHand } : player);
        const newcurrentindex = nextPlayerIndex(prev, prev.direction);
        return {
          ...prev,
          discardPile: newDiscardPile,
          deck: newDeck,
          players: updatePlayers,
          currentPlayerIndex: newcurrentindex,
          turn_counter: prev.turn_counter + 1,

        };
      })
    }
  }

  useEffect(() => {
    if (!gamestate || gamestate.winnerIndex !== null) return;

    const isHumanTurn = gamestate.currentPlayerIndex === 0;
    if (isHumanTurn) return;

    const timer = setTimeout(() => {
      playAiTurn();
    }, 2000);

    return () => clearTimeout(timer);
  }, [gamestate?.turn_counter]);

  4
  function playAiTurn() {
    setgamestate(prev => {
      if (!prev) return prev;

      let newplayerindex = prev.currentPlayerIndex;
      const newdiscardPile = [...prev.discardPile];
      const newdeck = [...prev.deck];
      let direction: 1 | -1 = prev.direction;
      let steps = 1;
      const topcard = newdiscardPile[newdiscardPile.length - 1];
      const players = [...prev.players];
      let newcurrentColor = prev.current_color;

      const playedcardindex = players[newplayerindex].hand.findIndex(card => validCard(card, topcard, prev.current_color));

      if (playedcardindex === -1) {
        refillDeckIfEmpty(prev);
        const drawncard = newdeck.pop()!;
        players[newplayerindex] = {
          ...players[newplayerindex],
          hand: [...players[newplayerindex].hand, drawncard]
        }
        newplayerindex = nextPlayerIndex(prev, direction, steps);

        return {
          ...prev,
          players: players,
          currentPlayerIndex: newplayerindex,
          deck: newdeck,
          discardPile: newdiscardPile,
          turn_counter: prev.turn_counter + 1,
        }
      }

      const currentHand = [...players[newplayerindex].hand];
      const [playedcard] = currentHand.splice(playedcardindex, 1);
      const winnerAfter = currentHand.length === 0 ? newplayerindex : null;
      players[newplayerindex] = {
        ...players[newplayerindex],
        hand: currentHand,
      };
      if (winnerAfter !== null) {
        newdiscardPile.push(playedcard);
        return {
          ...prev,
          players,
          discardPile: newdiscardPile,
          winnerIndex: winnerAfter,
          deck: newdeck,
          turn_counter: prev.turn_counter + 1,
          current_color: playedcard.color,
        };
      }
      newdiscardPile.push(playedcard);
      newcurrentColor = playedcard.color;
      switch (playedcard.type) {
        case 'skip':
          {
            steps = 2;
            break;
          }
        case 'reverse':
          {
            direction = (direction * -1) as 1 | -1;
            steps = prev.players.length === 2 ? 2 : 1;
            break;
          }
        case 'draw2':
          {
            const next = nextPlayerIndex(prev, direction, 1);
            refillDeckIfEmpty(prev);
            players[next] = {
              ...players[next],
              hand: [
                ...players[next].hand,
                newdeck.pop()!,
                newdeck.pop()!,
              ],
            };
            steps = 2;
            break;
          }
        case 'wild':
          {
            const colors: Color[] = ['red', 'blue', 'green', 'yellow'];
            let ndx = Math.floor(Math.random() * ((colors.length - 1) + 1));
            newcurrentColor = colors[ndx];
            break;
          }
        case 'wild_draw4':
          {
            const next = nextPlayerIndex(prev, 1);
            refillDeckIfEmpty(prev);
            players[next] = {
              ...players[next],
              hand: [
                ...players[next].hand,
                newdeck.pop()!,
                newdeck.pop()!,
                newdeck.pop()!,
                newdeck.pop()!,
              ],
            };
            steps = 2;
            const colors: Color[] = ['red', 'blue', 'green', 'yellow'];
            let ndx = Math.floor(Math.random() * ((colors.length - 1) + 1));
            newcurrentColor = colors[ndx];
            break;
          }
      }
      newplayerindex = nextPlayerIndex(prev, direction, steps);
      return {
        ...prev,
        current_color: newcurrentColor,
        currentPlayerIndex: newplayerindex,
        deck: newdeck,
        pendingWild: null,
        direction: direction as 1 | -1,
        discardPile: newdiscardPile,
        players: players,
        turn_counter: prev.turn_counter + 1,
      };
    })
  }

  function handlePlayCard(card: CardInterface, index: number) {
    if (!gamestate || gamestate.winnerIndex !== null || gamestate.currentPlayerIndex !== 0) return;

    const topCard = gamestate.discardPile[gamestate.discardPile.length - 1];
    if (!validCard(card, topCard, gamestate.current_color!)) return;

    setgamestate(prev => {
      if (!prev) return prev;

      const players = prev.players.map((p, i) =>
        i === prev.currentPlayerIndex
          ? { ...p, hand: p.hand.filter((_, idx) => idx !== index) }
          : p
      );

      const newdeck = [...prev.deck];
      const discardPile = [...prev.discardPile, card];
      let direction: 1 | -1 = prev.direction;
      let steps = 1;
      const winner = checkWin(players, prev.currentPlayerIndex);

      if (winner !== null) {
        return {
          ...prev,
          deck: newdeck,
          players: players,
          discardPile: discardPile,
          winnerIndex: winner,
          turn_counter: prev.turn_counter + 1,
          current_color: card.color,
        };
      }
      switch (card.type) {
        case 'skip':
          steps = 2;
          break;

        case 'reverse':
          direction = (direction * -1) as 1 | -1;
          steps = prev.players.length === 2 ? 2 : 1;
          break;

        case 'draw2': {
          const next = nextPlayerIndex(prev, direction, 1);
          refillDeckIfEmpty(prev);
          players[next] = {
            ...players[next],
            hand: [
              ...players[next].hand,
              newdeck.pop()!,
              newdeck.pop()!,
            ],
          };
          steps = 2;
          break;
        }
        case 'wild':
        case 'wild_draw4': {
          return {
            ...prev,
            players,
            discardPile,
            pendingWild: {
              card,
              playerIndex: prev.currentPlayerIndex,
              turn_counter: prev.turn_counter + 1,
            },
          }
        }
      }
      const currentPlayerIndex = nextPlayerIndex(gamestate, direction, steps);

      return {
        ...prev,

        players,
        discardPile,
        direction,
        current_color: card.color ?? prev.current_color,
        currentPlayerIndex,
        deck: newdeck,
        turn_counter: prev.turn_counter + 1,
      };
    });
  }

  function handleChooseColor(color: Color) {
    setgamestate(prev => {
      if (!prev || !prev.pendingWild) return prev;

      const { card } = prev.pendingWild;
      let steps = 1;
      const newdeck = [...prev.deck];
      const players = [...prev.players];

      if (card.type === 'wild_draw4') {
        const next = nextPlayerIndex(prev, 1);
        refillDeckIfEmpty(prev);
        players[next] = {
          ...players[next],
          hand: [
            ...players[next].hand,
            newdeck.pop()!,
            newdeck.pop()!,
            newdeck.pop()!,
            newdeck.pop()!,
          ],
        };
        steps = 2;
      }
      const newplayerindex = nextPlayerIndex(prev, prev.direction, steps);

      return {
        ...prev,
        players,
        deck: newdeck,
        current_color: color,
        currentPlayerIndex: newplayerindex,
        pendingWild: null,
        turn_counter: prev.turn_counter + 1,
      };
    })
  }



    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black">
        <div
          className="relative w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url(${map})` }}
        >
          <ExitButton />

            {gamestate && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">

          <div className="absolute pointer-events-none" style={{ inset: "-5vmin" }}>
            <OffTurnRing
              currentPlayerIndex={gamestate.currentPlayerIndex}
              myPlayerIndex={0}
              totalPlayers={gamestate.players.length}
              color={gamestate.current_color}
            />
          </div>

          <div
            className="relative flex flex-row items-center"
            style={{ gap: "clamp(0.5rem, 2vmin, 4rem)" }}
          >
            <Deck
              onDraw={drawCard}
              currentcolor={gamestate.current_color}
            />
            <DiscardPile
              topCard={gamestate.discardPile[gamestate.discardPile.length - 1]}
              color={gamestate.current_color}
            />
          </div>
        </div>
      )}

        {gamestate && (
          <div className="absolute inset-0 z-10 overflow-visible">
            {gamestate.players.map((player, index) => {
              const positions = positionsByCount[gamestate.players.length];
              const position = positions[index];

              const handPositionClasses =
                position === "left"
                  ? `top-1/2 -translate-y-1/2 rotate-90 origin-center left-[var(--hand-edge-margin)] -translate-x-1/2`
                  : position === "right"
                  ? `top-1/2 -translate-y-1/2 -rotate-90 origin-center right-[var(--hand-edge-margin)] translate-x-1/2`
                  : position === "top"
                  ? `top-0 left-1/2 -translate-x-1/2 rotate-180`
                  : position === "bottom"
                  ? `bottom-0 left-1/2 -translate-x-1/2`
                  : "";

              return (
                <div
                  key={index}
                  className={`absolute flex overflow-visible ${handPositionClasses}`}
                >
                  <Hand
                    cards={player.hand}
                    position={position}
                    hidden={position !== "bottom"}
                    onCardClick={position === "bottom" ? handlePlayCard : undefined}
                    active={index === gamestate.currentPlayerIndex}
                    name={gamestate.players[index].id}
                    avatar={avatar}
                    offline={true}
                  />
                </div>
              );
            })}
          </div>
        )}

        {gamestate?.pendingWild && (
          <ColorPicker onSelect={handleChooseColor} />
        )}

        {gamestate?.winnerIndex !== null && (
          <WinnerScreen
            winnerIndex={gamestate?.winnerIndex!}
            winnerName={gamestate?.players[gamestate.winnerIndex ?? 0]?.id}
            youWon={gamestate?.winnerIndex === 0}
            config={config}
          />
        )}
      </div>
    </div>
  );

}

