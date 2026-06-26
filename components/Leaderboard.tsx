import Image from "next/image";
import { GameType } from "@/types/dashboard";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface LeaderboardPlayer {
  rank: number;
  name: string;
  level: number;
  points: number;
  wins: number;
  winRate: number;
  profileImage: string;
}

interface LeaderboardProps {
  activeGame: GameType;
}

export function Leaderboard({ activeGame }: LeaderboardProps) {
  const [topPlayers, setTopPlayers] = useState<LeaderboardPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await api.get("/leader", { params: { gameType: activeGame } });
        if (res.data.success && Array.isArray(res.data.data)) {
          const players: LeaderboardPlayer[] = res.data.data.map((user: any, index: number) => {
            let rank: number, level: number, points: number, wins: number, loses: number;

            if (activeGame === "uno") {
              rank = user.rank ?? index + 1;
              level = user.level ?? 0;
              points = user.points ?? 0;
              wins = user.wins ?? 0;
              loses = user.loses ?? 0;
            } else {
              rank = user.t_rank ?? index + 1;
              level = user.t_level ?? 0;
              points = user.t_points ?? 0;
              wins = user.t_wins ?? 0;
              loses = user.t_loses ?? 0;
            }

            const totalGames = wins + loses;
            const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 1000) / 10 : 0;

            return {
              rank,
              name: user.username ?? "Unknown",
              level,
              points,
              wins,
              winRate,
              profileImage: user.img || "/assets/logo.png",
            };
          });
          setTopPlayers(players);
        }
      } catch (err) {
        console.error("Failed to fetch leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [activeGame]);

  const getRankColor = (rank: number) => {
    if (rank === 1) return "#f4f940";
    if (rank === 2) return "#a7f641";
    if (rank === 3) return "#8208da";
    return "#d5cccc";
  };

  const getRankIcon = (rank: number) => {
    return null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-[#a7f641] font-bebas text-2xl">Loading Leaderboard...</p>
      </div>
    );
  }

  if (topPlayers.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-[#d5cccc] font-bebas text-2xl">No players found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">

      {topPlayers.length >= 3 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 mb-6 sm:mb-8">

          <div className="pt-6 sm:pt-8 md:pt-12">
            <div className="relative pt-6 sm:pt-8 md:pt-12 px-2 sm:px-4 md:px-8 pb-4 sm:pb-6 md:pb-8 rounded-lg text-center overflow-visible" style={{ backgroundImage: "url('/assets/frame.png')", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
              <div className="relative w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 mx-auto mb-2 sm:mb-3 md:mb-4 rounded-full overflow-hidden border-2 sm:border-3 md:border-4 border-[#a7f641]">
                <img
                  src={topPlayers[1].profileImage}
                  alt={topPlayers[1].name}
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-bebas text-white text-[16px] sm:text-[20px] md:text-[24px] lg:text-[32px] leading-none mb-1 sm:mb-2">
                {topPlayers[1].name}
              </h3>
              <div className="font-bebas text-[#a7f641] text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px] leading-none mb-1 sm:mb-2">
                #{topPlayers[1].rank}
              </div>
            </div>
          </div>


          <div>
            <div className="relative pt-8 sm:pt-10 md:pt-12 lg:pt-16 px-2 sm:px-4 md:px-8 pb-4 sm:pb-6 md:pb-8 rounded-lg text-center overflow-visible" style={{ backgroundImage: "url('/assets/frame.png')", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-32 lg:h-32 mx-auto mb-2 sm:mb-3 md:mb-4 rounded-full overflow-hidden border-2 sm:border-3 md:border-4 border-[#f4f940]">
                <img
                  src={topPlayers[0].profileImage}
                  alt={topPlayers[0].name}
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-bebas text-white text-[20px] sm:text-[24px] md:text-[32px] lg:text-[40px] leading-none mb-1 sm:mb-2">
                {topPlayers[0].name}
              </h3>
              <div className="font-bebas text-[#f4f940] text-[32px] sm:text-[40px] md:text-[52px] lg:text-[64px] leading-none mb-1 sm:mb-2">
                #{topPlayers[0].rank}
              </div>
            </div>
          </div>


          <div className="pt-6 sm:pt-8 md:pt-12">
            <div className="relative pt-6 sm:pt-8 md:pt-12 px-2 sm:px-4 md:px-8 pb-4 sm:pb-6 md:pb-8 rounded-lg text-center overflow-visible" style={{ backgroundImage: "url('/assets/frame.png')", backgroundSize: "100% 100%", backgroundPosition: "center", backgroundRepeat: "no-repeat" }}>
              <div className="relative w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 mx-auto mb-2 sm:mb-3 md:mb-4 rounded-full overflow-hidden border-2 sm:border-3 md:border-4 border-[#8208da]">
                <img
                  src={topPlayers[2].profileImage}
                  alt={topPlayers[2].name}
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-bebas text-white text-[16px] sm:text-[20px] md:text-[24px] lg:text-[32px] leading-none mb-1 sm:mb-2">
                {topPlayers[2].name}
              </h3>
              <div className="font-bebas text-[#8208da] text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px] leading-none mb-1 sm:mb-2">
                #{topPlayers[2].rank}
              </div>
            </div>
          </div>
        </div>
      )}


      <div className="bg-[rgba(0,0,0,0.6)] rounded-lg border-2 border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.3)] overflow-hidden">

        <div className="bg-[url('/assets/banner.png')] p-2 sm:p-3 md:p-4 grid grid-cols-12 gap-1 sm:gap-2 md:gap-4 border-b-2 border-[#a7f641]">
          <div className="col-span-1 font-bebas text-[#a7f641] text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
            RANK
          </div>
          <div className="col-span-4 font-bebas text-[#a7f641] text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
            PLAYER
          </div>
          <div className="col-span-2 text-center font-bebas text-[#a7f641] text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
            LEVEL
          </div>
          <div className="col-span-2 text-center font-bebas text-[#a7f641] text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
            POINTS
          </div>
          <div className="col-span-2 text-center font-bebas text-[#a7f641] text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
            WIN RATE
          </div>
        </div>


        <div className="divide-y divide-white/10 max-h-[300px] sm:max-h-[350px] md:max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#a7f641] scrollbar-track-[rgba(0,0,0,0.3)]">
          {topPlayers.map((player, index) => (
            <div
              key={index}
              className={`p-2 sm:p-3 md:p-4 grid grid-cols-12 gap-1 sm:gap-2 md:gap-4 items-center transition-all duration-300 ${
                player.rank <= 3
                  ? "bg-[rgba(255,255,255,0.05)]"
                  : "hover:bg-[rgba(255,255,255,0.05)]"
              }`}
            >

              <div className="col-span-1 flex items-center gap-1 sm:gap-2">
                {getRankIcon(player.rank) || (
                  <span
                    className="font-bebas text-[16px] sm:text-[20px] md:text-[24px] lg:text-[28px] leading-none"
                    style={{ color: getRankColor(player.rank) }}
                  >
                    #{player.rank}
                  </span>
                )}
              </div>


              <div className="col-span-4 flex items-center gap-2 sm:gap-3 md:gap-4">
                <div>
                  <h4 className="font-bebas text-white text-[14px] sm:text-[16px] md:text-[20px] lg:text-[24px] leading-none mb-1">
                    {player.name}
                  </h4>
                </div>
              </div>


              <div className="col-span-2 text-center">
                <div className="inline-flex items-center gap-1 sm:gap-2 bg-[rgba(167,246,65,0.2)] border border-[#a7f641] rounded-full px-2 sm:px-3 md:px-4 py-1 sm:py-2">
                  <span className="font-bebas text-white text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
                    {player.level}
                  </span>
                </div>
              </div>


              <div className="col-span-2 text-center">
                <p className="font-bebas text-white text-[14px] sm:text-[16px] md:text-[20px] lg:text-[24px] leading-none">
                  {player.points.toLocaleString()}
                </p>
              </div>


              <div className="col-span-2 text-center">
                <div className="flex items-center justify-center gap-1 sm:gap-2">
                  <span className="font-bebas text-[#8208da] text-[12px] sm:text-[14px] md:text-[16px] lg:text-[20px]">
                    {player.winRate}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
