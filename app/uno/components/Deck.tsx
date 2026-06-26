import React from "react";
import { Color} from "@/app/uno/logic/types";

type DeckProps = {
  onDraw: () => void;
  currentcolor:Color;

};
const GLOW_COLOR: Record<Color, string> = {
  red: "rgb(239,68,68)",
  blue: "rgb(59,130,246)",
  green: "rgb(34,197,94)",
  yellow: "rgb(250,204,21)",
  wild: ""
};
export default function Deck({ onDraw, currentcolor }: DeckProps) {
  return (
    <div className="flex flex-col items-center select-none overflow-visible gap-2">
      <div
        onClick={onDraw}
        className="w-[var(--card-w)] h-[var(--card-h)] rounded-xl flex items-center justify-center overflow-visible"
      >
        <div
          className={`w-2/3 h-2/3 bg-cover bg-center bg-no-repeat transition-all duration-200 cursor-pointer hover:scale-110 hover:-translate-y-2 active:scale-95 active:translate-y-0
          `}
          style={{
            backgroundImage: `url('./CARDS/picker${currentcolor}.png')`,
            filter: `drop-shadow(0 0 var(--glow-blur-max) ${GLOW_COLOR[currentcolor]})`,
          }}
        />
      </div>
    </div>
  );
}
