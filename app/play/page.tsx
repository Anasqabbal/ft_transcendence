import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PlayModePage() {
  const games = [
    {
      id: 1,
      title: "UNO",
      description: "",
      players: "2-4 Players",
      path: "/uno",
    },
    {
      id: 2,
      title: "TIC TAC TOE",
      description: "",
      players: "2 Players",
      path: "/tic-tac-toe",
    },
  ];

  return (
    <div className="relative w-full min-h-screen bg-black text-white flex flex-col">
      
      <div className="absolute inset-0 pointer-events-none z-0">
        <Image
          src="/assets/background4.png"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
      </div>

      <Navbar activePage="play" />

      <main className="relative z-10 flex-grow max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-12 w-full">
        
        <div className="text-center mb-8 sm:mb-12 md:mb-16">
          <div className="bg-[url('/assets/choose.png')] w-[280px] sm:w-[400px] md:w-[500px] lg:w-[600px] h-16 sm:h-20 md:h-24 bg-contain bg-center bg-no-repeat mx-auto mb-4">
          </div>
          <p className="text-[#d5cccc] text-[14px] sm:text-[16px] md:text-[18px]">
            Select a game to start playing
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {games.map((game) => (
            <Link
              key={game.id}
              href={game.path}
              className="group relative transition-all duration-300 hover:scale-105"
            >
              <div className="relative w-full" style={{ aspectRatio: "407/228" }}>
                <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-4">
                  <p className="font-bebas text-[28px] sm:text-[32px] md:text-[40px] leading-none text-white group-hover:text-[#a7f641] transition-colors duration-300 text-center uppercase">
                    {game.title}
                  </p>
                  <p className="text-[#d5cccc] text-[12px] sm:text-[14px] md:text-[16px] mt-2 text-center group-hover:text-white transition-colors duration-300">
                    {game.description}
                  </p>
                  <p className="text-[#8208da] text-[10px] sm:text-[12px] md:text-[14px] mt-1 font-medium">
                    {game.players}
                  </p>
                </div>

                <div className="absolute inset-0 z-10 pointer-events-none">
                  <Image
                    src="/assets/box-frame.png"
                    alt="Frame"
                    fill
                    className="object-contain transition-opacity duration-300 opacity-100 group-hover:opacity-0"
                  />
                  <Image
                    src="/assets/box-frame2.png"
                    alt="Frame Active"
                    fill
                    className="object-contain transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                  />
                </div>
              </div>
            </Link>
          ))}

          <div className="relative cursor-not-allowed opacity-40 select-none">
            <div className="relative w-full" style={{ aspectRatio: "407/228" }}>
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-4">
                <p className="font-bebas text-[28px] sm:text-[32px] md:text-[40px] leading-none text-white text-center">
                  LIAR&apos;S BAR
                </p>
                <p className="text-[#d5cccc] text-[12px] sm:text-[14px] md:text-[16px] mt-2 text-center">
                  Coming Soon
                </p>
                <p className="text-[#8208da] text-[10px] sm:text-[12px] md:text-[14px] mt-1 font-medium">
                  2-4 Players
                </p>
              </div>
              <div className="absolute inset-0 z-10 pointer-events-none">
                <Image
                  src="/assets/box-frame.png"
                  alt="Frame"
                  fill
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full">
        <Footer />
      </footer>
    </div>
  );
}