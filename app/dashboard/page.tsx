"use client"
import Image from "next/image";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Trophy, Zap, Flame } from "lucide-react";
import { PlayerStats } from "@/components/dashboard/PlayerStats";
import { RecentMatches } from "@/components/dashboard/RecentMatches";
import { useState, useEffect } from 'react';
import { GameType } from "@/types/dashboard";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const router = useRouter();
  const [activeGame, setActiveGame] = useState<GameType>("uno");
  const [user, setUser] = useState<any>(null);
  const [Loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
          const res = await api.get('/me');
          if (res.data.success) {
              setUser(res.data.user);
          }
      } catch (err) {
          console.error("Failed to fetch user:", err);
      }
      finally {
          setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (Loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <p className="text-[#a7f641] font-bebas text-2xl">Loading Dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center flex-col gap-4">
        <p className="text-[#da0882] font-bebas text-2xl">No user found. Please login.</p>
        <button
            onClick={() => router.push('/home')}
            className="font-bebas text-[18px] sm:text-[22px] py-2 sm:py-3 px-6 sm:px-8 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat bg-[url('/assets/redbutt.png')] text-[#52015a] border-2 border-[#8d049a] shadow-[0_0_15px_rgba(218,8,130,0.5)] hover:shadow-[0_0_25px_rgba(218,8,130,0.7)] hover:scale-105"
        >
            BACK TO LOGIN
        </button>
</div>
    );
  }

  const mockUser = {
    username: user.username || "PlayerOne",
    level: user.level,
    wins: user.wins,
  };
  const bannerStats = {
    uno: { wins: user.wins, streak: user.wins - user.loses, points: user.points + user.level * 25, level: user.level, rank: user.rank, loses: user.loses, xp: user.points },
    tictactoe: { wins: user.t_wins, streak: user.t_wins - user.t_loses, points: user.t_points + user.t_level * 25, level: user.t_level, rank: user.t_rank, loses: user.t_loses, xp: user.t_points },
  };

  const currentBannerStats = bannerStats[activeGame];

  return (
    <div className="relative w-full min-h-screen bg-black text-white overflow-auto flex flex-col">

      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/assets/bg22.jpg"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
      </div>


      <Navbar activePage="dashboard" />


      <div className="relative z-10 mx-auto max-w-7xl pt-6 px-4 sm:px-6 md:px-8 pb-6">

        <div className="mb-6">
          <div
            style={{
              backgroundImage: `linear-gradient(to right, rgba(130, 8, 218, 0.7), rgba(0, 0, 0, 0.5)), url('${user?.banner}')`,
            }}
            className="rounded-lg border-2 border-[#a7f641] bg-cover bg-center p-4 sm:p-6 md:p-8 lg:p-12 shadow-[0_0_20px_rgba(167,246,65,0.3)]"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="relative flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-4 border-[#a7f641] bg-[rgba(167,246,65,0.2)] shadow-[0_0_15px_rgba(167,246,65,0.5)] overflow-hidden">
                  <Image
                    src={`${(user?.img as unknown as string) || "/assets/logo.png"}`}
                    alt={user?.username || "user"}
                    fill
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="text-center sm:text-left">
                  <h1 className="font-bebas mb-2 text-[32px] sm:text-[36px] md:text-[40px] leading-none text-white">
                    {mockUser.username}
                  </h1>
                  <div className="flex items-center justify-center sm:justify-start gap-2 sm:gap-4">
                    <span className="font-bebas text-[16px] sm:text-[18px] md:text-[20px] text-[#a7f641]">
                      Level {currentBannerStats.level}
                    </span>
                    <span className="text-[14px] sm:text-[16px] md:text-[18px] text-white/70">•</span>
                    <span className="font-bebas text-[16px] sm:text-[18px] md:text-[20px] text-[#f4f940]">
                      Rank #{currentBannerStats.rank}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-4 sm:gap-6 md:gap-8">
                <div className="text-center">
                  <div className="mb-1 flex items-center justify-center gap-1 sm:gap-2">
                    <Trophy className="h-4 w-4 sm:h-5 sm:w-5 text-[#f4f940]" />
                    <p className="font-bebas text-[22px] sm:text-[24px] md:text-[28px] leading-none text-white">
                      {currentBannerStats.wins}
                    </p>
                  </div>
                  <p className="text-[12px] sm:text-[13px] md:text-[14px] text-[#d5cccc]">Wins</p>
                </div>
                <div className="text-center">
                  <div className="mb-1 flex items-center justify-center gap-1 sm:gap-2">
                    <Flame className="h-4 w-4 sm:h-5 sm:w-5 text-[#8208da]" />
                    <p className="font-bebas text-[22px] sm:text-[24px] md:text-[28px] leading-none text-white">
                      {currentBannerStats.streak}
                    </p>
                  </div>
                  <p className="text-[12px] sm:text-[13px] md:text-[14px] text-[#d5cccc]">NetWins</p>
                </div>
                <div className="text-center">
                  <div className="mb-1 flex items-center justify-center gap-1 sm:gap-2">
                    <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-[#a7f641]" />
                    <p className="font-bebas text-[22px] sm:text-[24px] md:text-[28px] leading-none text-white">
                      {currentBannerStats.points.toLocaleString()}
                    </p>
                  </div>
                  <p className="text-[12px] sm:text-[13px] md:text-[14px] text-[#d5cccc]">Points</p>
                </div>
              </div>
            </div>
          </div>
        </div>


        <div className="bg-[rgba(0,0,0,0.6)] p-4 sm:p-5 md:p-6 rounded-lg border-2 border-[#f4f940] shadow-[0_0_20px_rgba(244,249,64,0.3)] mb-4 sm:mb-6">
          <h2 className="font-bebas text-[#f4f940] text-[20px] sm:text-[24px] md:text-[28px] mb-3 sm:mb-4 leading-none">
            SELECT GAME
          </h2>
          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={() => setActiveGame("uno")}
              className={`flex-1 font-bebas text-[14px] sm:text-[18px] md:text-[22px] py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${activeGame === "uno"
                  ? "bg-[url('/assets/butt.png')] text-black border-2 border-[#a7f641] shadow-[0_0_15px_rgba(167,246,65,0.5)]"
                  : "bg-[rgba(255,255,255,0.05)] text-[#d5cccc] border-2 border-white/20 hover:border-[#f4f940]"
                }`}
            >
              UNO
            </button>
            <button
              onClick={() => setActiveGame("tictactoe")}
              className={`flex-1 font-bebas text-[14px] sm:text-[18px] md:text-[22px] py-2 sm:py-2.5 md:py-3 px-2 sm:px-3 md:px-4 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${activeGame === "tictactoe"
                  ? "bg-[url('/assets/butt.png')] text-black border-2 border-[#a7f641] shadow-[0_0_15px_rgba(167,246,65,0.5)]"
                  : "bg-[rgba(255,255,255,0.05)] text-[#d5cccc] border-2 border-white/20 hover:border-[#f4f940]"
                }`}
            >
              TIC-TAC-TOE
            </button>
          </div>
        </div>


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <PlayerStats
              activeGame={activeGame}
              currentBannerStats={currentBannerStats as any}
            />
          </div>
          <div>
            <RecentMatches activeGame={activeGame} />
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
