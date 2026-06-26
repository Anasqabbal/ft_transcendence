import React from "react";
import { Card as CardInterface} from "@/app/uno/logic/types";

interface CardProps {
  card: CardInterface;
  onClick?: ()=> void;
  hidden?: boolean;

}
export default function Card({ card, onClick, hidden}: CardProps) {
  const { color, type, value } = card;

  const imagePath = hidden
    ? "./CARDS/back_card.png"
    : type === "number"
    ? `./CARDS/${color}${value}.png`
    : `./CARDS/${color}${type}.png`;
  return (
   <div
      onClick={onClick}
      className={`
        p-0
        m-0
        relative
        w-[var(--card-w)]
        h-[var(--card-h)]
        flex items-center justify-center

        bg-cover bg-center bg-no-repeat
        transition-all duration-200 ease-out
        ${hidden ? "" : "cursor-pointer hover:scale-110 active:scale-105 hover:-translate-y-6"}`}
      style={{ backgroundImage: `url(${imagePath})`}}
    >
    </div>
  );
}

