import Link from "next/link";
import { useEffect, useState } from "react";
import { XOGameConfig } from "../types";
import GameSummary from "./GameSummary";

interface QueueingProps {
    loadingElapsed: number;
    config: XOGameConfig;
    onCancel?: () => void;
}

export default function Queueing({ loadingElapsed, config, onCancel }: QueueingProps) {


    const [mounted, setMounted] = useState(false);
    const [seconds, setSeconds] = useState(0);

    useEffect(() => {
        setTimeout(() => {
            setMounted(true);
          }, 50);
    }, []);

    useEffect(() => {
      const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
      return () => clearInterval(timer);  // auto-cleanup when component unmounts
    }, []);

    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");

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
                {mm}:{ss}
              </h1>

              <button
                className="relative py-6 sm:py-8 px-20 rounded-lg border-2 bg-[url('/assets/redbutt.png')]
                border-[#ff2c2c] shadow-[0_0_20px_rgba(255,44,44,0.5)]
                transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,44,44,0.7)]"
                onClick={onCancel}
              >
                <span className="font-bebas text-black text-[26px] sm:text-[32px]">
                  CANCEL
                </span>
              </button>
            </div>
          </div>
        </div>
      );
}
