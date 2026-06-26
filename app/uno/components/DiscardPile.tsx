import Card from "./Card";
import { Card as CardInterface, Color } from "@/app/uno/logic/types";

interface DiscardPileProps {
  topCard: CardInterface;
  color:Color;

}

export default function DiscardPile({ topCard, color }: DiscardPileProps) {
  const glowColor =
    color === "red" ? "rgb(239,68,68)" :
    color === "blue" ? "rgb(59,130,246)" :
    color === "green" ? "rgb(34,197,94)" :
    "rgb(250,204,21)";

  return (
    <div className="relative flex flex-col items-center select-none pointer-events-none overflow-visible">


      <div
        className="absolute inset-0"
        style={{
          transform: "rotate(-6deg) translate(-2px, 2px)",

          filter: `drop-shadow(0 0 var(--glow-blur-max) ${glowColor})`,
        }}
      >
        <Card card={topCard} />
      </div>

      <div
        className="absolute inset-0"
        style={{
          transform: "rotate(10deg) translate(2px, -1px)",

          filter: `drop-shadow(0 0 var(--glow-blur-max) ${glowColor})`,
        }}
      >
        <Card card={topCard} />
      </div>

      <div
        style={{
          filter: `drop-shadow(0 0 var(--glow-blur-max) ${glowColor}) drop-shadow(0 0 calc(var(--glow-blur-max) * 2) ${glowColor}66)`,
          transform: "rotate(-1deg)",
          transition: "filter 0.3s ease",
        }}
      >
        <Card card={topCard} />
      </div>
    </div>
  );
}

