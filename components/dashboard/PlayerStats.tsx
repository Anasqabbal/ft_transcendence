"use client";

import { Target, TrendingUp, Award, Star } from "lucide-react";
import { GameType } from "@/types/dashboard";

interface PlayerStatsProps {
  activeGame: GameType;
  currentBannerStats: {
    wins: number;
    streak: number;
    loses: number;
    xp: number;
    losses: number;
    level: number;
    rank: string;
  };
}

export function PlayerStats({ activeGame , currentBannerStats}: PlayerStatsProps) {
  const totalGames = currentBannerStats.wins + currentBannerStats.loses;
  const netW = currentBannerStats.wins - currentBannerStats.loses;
  let winRateC : string = (currentBannerStats.wins / totalGames * 100).toFixed(2) + " %";
  const achivement1 : Boolean = currentBannerStats.wins >= 1;
  const achivement2 : Boolean = currentBannerStats.wins  >= 20;
  const achivement3 : Boolean = currentBannerStats.wins  >= 100;
  const achivement4 : Boolean = totalGames >= 500;
  if (totalGames === 0)
    winRateC = "- - %";
  const currentStats = {
    wins: currentBannerStats.wins,
    losses: currentBannerStats.loses,
    winRate: winRateC,
    ranking: currentBannerStats.rank,
    level: currentBannerStats.level ,
    totalGames: totalGames,
    xp: currentBannerStats.xp,
    netWins: netW,
    perform: netW > 5 ? "future king" : netW > 3 ? "hot stuff" : netW >= 0 ? "rookie" : "bottom feeder",
    achievements: [
      { name: "First Blood", icon: "⚡", unlocked: achivement1 },
      { name: "On Fire", icon: "🔥", unlocked: achivement2 },
      { name: "Champion", icon: "👑", unlocked: achivement3 },
      { name: "Dedicated", icon: "💎", unlocked: achivement4 },
    ],
  };

  return (
    <div className="bg-[rgba(0,0,0,0.6)] p-4 sm:p-5 md:p-6 rounded-lg border-2 border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.3)]">
      <h2 className="font-bebas text-[#a7f641] text-[24px] sm:text-[28px] md:text-[32px] mb-4 sm:mb-5 md:mb-6 leading-none">
        GAME STATISTICS
      </h2>


      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-5 md:mb-6">
        <div className="bg-[rgba(167,246,65,0.1)] p-3 sm:p-4 rounded-lg border border-[#a7f641]">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <p className="text-[#d5cccc] text-[12px] sm:text-[13px] md:text-[14px]">WINS</p>
          </div>
          <p className="font-bebas text-[#a7f641] text-[24px] sm:text-[30px] md:text-[36px] leading-none">
            {currentStats.wins}
          </p>
        </div>

        <div className="bg-[rgba(218,8,130,0.1)] p-3 sm:p-4 rounded-lg border border-[#da0882]">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-[#da0882]" />
            <p className="text-[#d5cccc] text-[12px] sm:text-[13px] md:text-[14px]">LOSSES</p>
          </div>
          <p className="font-bebas text-[#da0882] text-[24px] sm:text-[30px] md:text-[36px] leading-none">
            {currentStats.losses}
          </p>
        </div>

        <div className="bg-[rgba(130,8,218,0.1)] p-3 sm:p-4 rounded-lg border border-[#8208da]">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-[#8208da]" />
            <p className="text-[#d5cccc] text-[12px] sm:text-[13px] md:text-[14px]">WIN RATE</p>
          </div>
          <p className="font-bebas text-[#8208da] text-[24px] sm:text-[30px] md:text-[36px] leading-none">
            {currentStats.winRate}
          </p>
        </div>

        <div className="bg-[rgba(244,249,64,0.1)] p-3 sm:p-4 rounded-lg border border-[#f4f940]">
          <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-[#f4f940]" />
            <p className="text-[#d5cccc] text-[12px] sm:text-[13px] md:text-[14px]">RANKING</p>
          </div>
          <p className="font-bebas text-[#f4f940] text-[24px] sm:text-[30px] md:text-[36px] leading-none">
            {currentStats.ranking}
          </p>
        </div>
      </div>


      <div className="bg-[rgba(255,255,255,0.05)] p-3 sm:p-4 rounded-lg border border-white/20 mb-4 sm:mb-5 md:mb-6">
        <div className="flex items-center justify-between mb-2 sm:mb-3">
          <div className="flex items-center gap-1 sm:gap-2">
            <Star className="w-4 h-4 sm:w-5 sm:h-5 text-[#a7f641]" />
            <span className="text-white text-[14px] sm:text-[15px] md:text-[16px]">Level</span>
          </div>
          <span className="font-bebas text-[#a7f641] text-[24px] sm:text-[28px] md:text-[32px] leading-none">
            {currentStats.level}
          </span>
        </div>
        <div className="w-full h-2 sm:h-2.5 md:h-3 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden border border-white/20">
          <div
            className="h-full transition-all duration-300 rounded-full bg-gradient-to-r from-[#8208da] to-[#a7f641]"
            style={{
              width: `${((currentStats.xp / 2.5) % 10) * 10}%`,
              boxShadow: "0 0 10px rgba(167, 246, 65, 0.5)",
            }}
          />
        </div>
        <p className="text-[#d5cccc] text-[10px] sm:text-[11px] md:text-[12px] mt-2 text-right">
          {currentStats.xp % 25}/25 to Level {currentStats.level + 1}
        </p>
      </div>


      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-5 md:mb-6">
        <div className="text-center bg-[rgba(255,255,255,0.05)] p-2 sm:p-3 rounded border border-white/10">
          <p className="text-[#d5cccc] text-[10px] sm:text-[11px] md:text-[12px] mb-1">TOTAL GAMES</p>
          <p className="font-bebas text-white text-[18px] sm:text-[20px] md:text-[24px] leading-none">
            {currentStats.totalGames}
          </p>
        </div>
        <div className="text-center bg-[rgba(167,246,65,0.1)] p-2 sm:p-3 rounded border border-[#a7f641]">
          <p className="text-[#d5cccc] text-[10px] sm:text-[11px] md:text-[12px] mb-1">NET WINS</p>
          <p className="font-bebas text-[#a7f641] text-[18px] sm:text-[20px] md:text-[24px] leading-none">
            {currentStats.netWins}
          </p>
        </div>
        <div className="text-center bg-[rgba(255,255,255,0.05)] p-2 sm:p-3 rounded border border-white/10">
          <p className="text-[#d5cccc] text-[10px] sm:text-[11px] md:text-[12px] mb-1">PERFORMANCE</p>
          <p className="font-bebas text-white text-[18px] sm:text-[20px] md:text-[24px] leading-none">
            {currentStats.perform}
          </p>
        </div>
      </div>


      <div>
        <h3 className="font-bebas text-[#f4f940] text-[16px] sm:text-[18px] md:text-[20px] mb-2 sm:mb-3 leading-none">
          ACHIEVEMENTS
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {currentStats.achievements.map((achievement, index) => (
            <div
              key={index}
              className={`p-2 sm:p-3 rounded-lg border ${
                achievement.unlocked
                  ? "bg-[rgba(167,246,65,0.1)] border-[#a7f641]"
                  : "bg-[rgba(255,255,255,0.03)] border-white/10 opacity-50"
              }`}
            >
              <div className="flex items-center gap-1 sm:gap-2">
                <span className="text-[18px] sm:text-[20px] md:text-[24px]">{achievement.icon}</span>
                <span
                  className={`text-[11px] sm:text-[12px] md:text-[14px] ${
                    achievement.unlocked ? "text-white" : "text-[#d5cccc]"
                  }`}
                >
                  {achievement.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
