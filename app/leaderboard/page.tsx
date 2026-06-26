"use client"
import { Navbar } from "@/components/Navbar";
import { Leaderboard } from "@/components/Leaderboard";
import Footer from "@/components/Footer";
import { useState } from 'react';
import { GameType } from "@/types/dashboard";

export default function LeaderboardPage() {
  const [activeGame, setActiveGame] = useState<GameType>("uno");

  return (
    <div className="bg-[url('/assets/bg_b3737386.jpg')] relative w-full min-h-screen flex flex-col overflow-auto bg-cover bg-center">

      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-green-900/20 pointer-events-none" />


      <Navbar activePage="leaderboard" />

      <div className="relative z-10 flex-grow mx-auto w-full max-w-7xl pt-4 sm:pt-6 md:pt-8 px-4 sm:px-6 md:px-8 pb-6">
        <div className="mb-4 sm:mb-6">

          <div className="bg-[url('/assets/bglead.jpg')] p-4 sm:p-6 rounded-lg flex justify-center items-center min-h-[100px] sm:min-h-[120px] md:min-h-[150px]">


            <div className="bg-[url('/assets/leadertext.png')] w-[250px] sm:w-[300px] md:w-[350px] lg:w-[400px] h-16 sm:h-20 md:h-24 bg-contain bg-center bg-no-repeat">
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

        <Leaderboard activeGame={activeGame}/>
      </div>

      <div className="relative z-10 w-full mt-auto">
        <Footer />
      </div>
    </div>
  );
}