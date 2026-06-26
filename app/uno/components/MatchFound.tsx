

import {useEffect, useState } from "react";
import { UnoGameConfig } from "@/app/uno/logic/types";
import GameSummary from "./UnoSummary";

interface MatchedProps { 
    countdown: number;
    config: UnoGameConfig;
}

export default function Matched({countdown, config,}: MatchedProps) {

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setTimeout(() => {
            setMounted(true);
          }, 50);

    }, []);

    return (
        <div className="fixed inset-0 z-50 bg-black/60">
          <div className="absolute inset-0 pointer-events-none backdrop-blur-sm bg-black/20" />

          <div className="relative z-10 flex items-center justify-center min-h-screen">
            <div
              className={`transform transition-all duration-500 ease-out flex flex-col items-center justify-center gap-10 ${
                mounted ? "scale-100 opacity-100" : "scale-75 opacity-0"
              }`}
            >
              {config && <GameSummary config={config} youwon={true} />}

            <h1 className="font-bebas text-[#58e12a] text-[64px] sm:text-[96px] lg:text-[128px] tracking-tight">
                MATCH FOUND!
              </h1>
              <h1 className="font-bebas text-[#58e12a] text-[64px] sm:text-[96px] lg:text-[128px] tracking-tight">
                {countdown}
              </h1>
            </div>
          </div>
        </div>
      );

}