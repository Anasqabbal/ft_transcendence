"use client";

import { Trophy, X, Clock, User } from "lucide-react";
import { GameType } from "@/types/dashboard";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Match {
  opponentNames: string;
  result: "win" | "loss";
  date: string;
  time: string;
  gameScore: string;
}

interface RecentMatchesProps {
  activeGame: GameType;
}

const gameTypeMap: Record<GameType, string> = {
  uno: "uno",
  tictactoe: "tic-tac-toe",
};

export function RecentMatches({ activeGame }: RecentMatchesProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/recent_matches?gameType=${gameTypeMap[activeGame]}`)
      .then((response) => {
        setMatches(response.data.matches || []);
      })
      .catch((error) => {
        console.error("Error fetching recent matches:", error);
        setMatches([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeGame]);

  return (
    <div className="bg-[rgba(0,0,0,0.6)] p-4 sm:p-5 md:p-6 rounded-lg border-2 border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.3)]">
      <h2 className="font-bebas text-[#a7f641] text-[24px] sm:text-[28px] md:text-[32px] mb-4 sm:mb-5 md:mb-6 leading-none">
        MATCH HISTORY
      </h2>

      {loading ? (
        <p className="text-[#d5cccc] text-center font-bebas text-[18px]">
          LOADING...
        </p>
      ) : matches.length === 0 ? (
        <p className="text-[#d5cccc] text-center font-bebas text-[18px]">
          NO MATCHES FOUND
        </p>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          {matches.map((match, index) => (
            <div
              key={index}
              className="bg-[rgba(255,255,255,0.05)] p-3 sm:p-4 rounded-lg border border-white/10 hover:border-white/30 transition-all duration-300 hover:bg-[rgba(255,255,255,0.08)]"
            >
              <div className="flex items-center justify-between flex-col sm:flex-row gap-3 sm:gap-0">
                <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full">
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center ${
                      match.result === "win"
                        ? "bg-[rgba(167,246,65,0.2)] border-2 border-[#a7f641]"
                        : "bg-[rgba(218,8,130,0.2)] border-2 border-[#da0882]"
                    }`}
                  >
                    {match.result === "win" ? (
                      <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-[#a7f641]" />
                    ) : (
                      <X className="w-4 h-4 sm:w-5 sm:h-5 text-[#da0882]" />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 sm:gap-3 mb-1 flex-wrap">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <User className="w-3 h-3 sm:w-4 sm:h-4 text-[#8208da]" />
                        <h3 className="font-bebas text-white text-[16px] sm:text-[18px] md:text-[20px] leading-none">
                          VS {match.opponentNames}
                        </h3>
                      </div>
                      <span className="text-[#d5cccc] text-[10px] sm:text-[11px] md:text-[12px] px-2 py-1 bg-[rgba(130,8,218,0.2)] rounded border border-[#8208da]">
                        {match.gameScore}
                      </span>

                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-[12px] md:text-[13px] text-[#d5cccc]">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {match.date} at {match.time}
                      </div>
                    </div>
                  </div>

                  <div className="text-center bg-[rgba(255,255,255,0.05)] py-1.5 sm:py-2 px-3 sm:px-4 rounded border border-white/10 hidden sm:block">
                  <p className="text-[#d5cccc] text-[10px] sm:text-[11px]">RESULT</p>
                    <p
                      className={`font-bebas text-[20px] sm:text-[24px] md:text-[28px] leading-none ${
                        match.result === "win" ? "text-[#a7f641]" : "text-[#da0882]"
                      }`}
                    >
                      {match.result.toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}