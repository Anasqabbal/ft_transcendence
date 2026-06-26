import Card from "./Card";
import { Card as CardInterface } from "@/app/uno/logic/types";
import { Position } from "@/app/uno/logic/types";

import Profile from "./pofile";

interface HandProps {
  cards: CardInterface[];
  hidden?: boolean;
  position: Position;
  onCardClick?: (card: CardInterface, index: number) => void;
  avatar: string | null | undefined; 
  active: boolean;
  name: string;
  offline?: boolean;
}

export default function Hand({ cards, position, hidden, onCardClick, active, name, avatar, offline }: HandProps) {
  const pflex = (position === 'bottom' || position === 'right' || position === 'top') ? "flex-row-reverse" : "flex-row";

  const resolvedAvatar = (offline && position !== "bottom") ? "/assets/gojo.jpeg" : avatar;

  const profileRotation = 
    position === "top" ? "rotate-180" : 
    position === "left" ? "-rotate-90" : 
    position === "right" ? "rotate-90" : "";

  const isActive = active && !hidden;
  const spacing = hidden
  ? `min(var(--card-w), (100% - var(--card-w)) / ${Math.max(cards.length - 1, 1)})` // opponents always spread
  : isActive
  ? `min(var(--card-w), (100% - var(--card-w)) / ${Math.max(cards.length - 1, 1)})` // your turn spread
  : `calc(var(--card-w) * 0.18)`;

  return (
    <div className={`flex ${pflex} gap-[var(--hand-gap)] overflow-visible items-center`}>
      <div className="relative overflow-visible w-[var(--hand-w)] h-[var(--hand-h)] flex">
        {cards.map((card, index) => (
          <div
            key={index}
            className="absolute overflow-visible"
            style={{
              left: `calc(
                (100% - (${spacing} * ${cards.length - 1} + var(--card-w))) / 2
                + ${index} * ${spacing}
              )`,
              zIndex: index,
              transform: isActive ? "translateY(-1vmin)" : "translateY(0px)",
              transition: "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), left 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          onMouseEnter={hidden ? undefined : (e) => {
            e.currentTarget.style.zIndex = "1000";
            e.currentTarget.style.transform = "translateY(-2vmin) scale(1.1)";
          }}
          onMouseLeave={hidden ? undefined : (e) => {
            e.currentTarget.style.zIndex = String(index);
            e.currentTarget.style.transform = isActive ? "translateY(-1vmin)" : "translateY(0px)";
          }}
          >
            <Card
              card={card}
              onClick={() => !hidden && onCardClick && onCardClick(card, index)}
              hidden={hidden}
            />
          </div>
        ))}
      </div>
      <div className={`relative z-50 ${profileRotation}`}>
        <Profile active={active} name={name} avatar={resolvedAvatar} />
      </div>
    </div>
  );
}