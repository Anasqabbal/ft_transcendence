import Link from "next/link";
import { useEffect, useState } from "react";
import { UnoGameConfig } from "@/app/uno/logic/types";
import GameSummary from "./UnoSummary";

export default function WinnerScreen({
  winnerIndex,
  winnerName,
  youWon,
  config,
}: {
  winnerIndex: number | null;
  winnerName?: string;
  youWon: boolean;
  config: UnoGameConfig;

}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

  }, []);

  if (winnerIndex === null) return null;

  return (
    <div className="relative w-full min-h-screen bg-black/60 z-40">

      <div className="absolute inset-0 z-0 pointer-events-none backdrop-blur-sm bg-black/20" />

      <div className="relative z-10 flex items-center justify-center min-h-screen">
        <div className={`transform transition-all duration-500 ease-out flex flex-col items-center justify-center gap-10 ${mounted ? "scale-100 opacity-100" : "scale-75 opacity-0"}`}>

          {config && <GameSummary config={config} youwon={youWon}></GameSummary>}
          <h1 className={`font-bebas ${youWon ? "text-[rgb(167,246,65)]" :"text-[#ff2c2c]"}   text-[48px] sm:text-[64px] lg:text-[80px]`}>
            {youWon ? "YOU WIN!" : "YOU LOSE!"}
          </h1>

          <Link href="/play">
          <button
            className={`
              relative
              w-40 h-14
              sm:w-48 sm:h-16
              md:w-56 md:h-18
              lg:w-64 lg:h-20

              rounded-lg
              border-2
              bg-cover bg-center

              ${youWon ? "bg-[url('/assets/butt.png')]" : "bg-[url('/assets/redbutt.png')]"}
              ${youWon ? "border-[#a7f641]" : "border-[#ff2c2c]"}
              ${youWon
                ? "shadow-[0_0_20px_rgba(167,246,65,0.5)] hover:shadow-[0_0_30px_rgba(167,246,65,0.7)]"
                : "shadow-[0_0_20px_rgba(255,44,44,0.5)] hover:shadow-[0_0_30px_rgba(255,44,44,0.7)]"}

              flex items-center justify-center
              transition-transform transition-shadow duration-300
              hover:scale-105
            `}
          >
            <span
              className="
                font-bebas
                text-black
                text-[22px]
                sm:text-[26px]
                md:text-[30px]
                pointer-events-none
                select-none
              "
            >
              BACK
            </span>
          </button>
        </Link>

        </div>
      </div>
    </div>
  );
}
