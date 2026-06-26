
import {useEffect, useState } from "react";
import { UnoGameConfig } from "@/app/uno/logic/types";
import GameSummary from "./UnoSummary";

interface QueueingProps { 
    loadingElapsed: number;
    config: UnoGameConfig;
    onCancel?: () => void;  
}

export default function Queueing({loadingElapsed, config, onCancel}: QueueingProps) {

    const [mounted, setMounted] = useState(false);
    const formatTime = (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = Math.floor(secs % 60);
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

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
                {formatTime(loadingElapsed)}
              </h1>



              <button
              onClick={onCancel}
              className="
                relative
                w-40 h-14
                sm:w-48 sm:h-16
                md:w-56 md:h-18
                lg:w-64 lg:h-20

                rounded-lg
                border-2
                border-[#ff2c2c]
                bg-[url('/assets/redbutt.png')]
                bg-cover bg-center

                shadow-[0_0_20px_rgba(255,44,44,0.5)]
                transition-transform transition-shadow duration-300
                hover:scale-105
                hover:shadow-[0_0_30px_rgba(255,44,44,0.7)]
                flex items-center justify-center
              "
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
                CANCEL
              </span>
              </button>

            </div>
          </div>
        </div>
      );

}