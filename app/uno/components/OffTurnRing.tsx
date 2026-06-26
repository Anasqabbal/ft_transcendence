

import { positionsByCount, Color } from "../logic/types";

type OffTurnRingProps = {
    currentPlayerIndex: number;
    myPlayerIndex: number;
    totalPlayers: number;
    color : Color;
    timerProgress?: number;
  };

  const POSITION_ANGLE: Record<string, number> = {
    bottom: 90,
    top: 270,
    left: 180,
    right: 0,
  };;

  const GLOW_COLOR: Record<Color, string> = {
    red: "rgb(239,68,68)",
    blue: "rgb(59,130,246)",
    green: "rgb(34,197,94)",
    yellow: "rgb(250,204,21)",
    wild: ""
  };

export default function OffTurnRing({
    currentPlayerIndex,
    myPlayerIndex,
    totalPlayers,
    color
  }: OffTurnRingProps) {

    const positions = positionsByCount[totalPlayers];
    if (!positions) return null;

    const relativeIndex =
      (currentPlayerIndex - myPlayerIndex + totalPlayers) % totalPlayers;

    const position = positions[relativeIndex];
    const angle = POSITION_ANGLE[position] ?? 90;

    const glow = GLOW_COLOR[color];

    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ borderRadius: "100%" }}
      >
        <div
          className="absolute inset-0"
          style={{
            borderRadius: "100%",
            transform: `rotate(${angle}deg)`,
            transition: "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
            background: `conic-gradient(
              transparent 0deg,
              transparent 70deg,
              ${glow} 85deg,
              ${glow} 95deg,
              transparent 110deg,
              transparent 360deg
            )`,
            WebkitMask:
              "radial-gradient(farthest-side, transparent calc(100% - 0.6vmin), white calc(100% - 0.6vmin))",
            mask:
              "radial-gradient(farthest-side, transparent calc(100% - 0.6vmin), white calc(100% - 0.6vmin))",
            filter: `drop-shadow(0 0 8px ${glow})`
          }}
        />
      </div>
    );
  }