import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";

export default function Home() {
  const players = [
    { id: 1, name: "You", position: "bottom", rotation: "rotate-0", cards: 7 },
    { id: 2, name: "Player 2", position: "left", rotation: "rotate-90", cards: 5 },
    { id: 3, name: "Player 3", position: "top", rotation: "rotate-180", cards: 6 },
    { id: 4, name: "Player 4", position: "right", rotation: "rotate-[-90deg]", cards: 8 },
  ];

  const renderPlayerCards = (player: typeof players[0]) => {
    return (
      <div className={`relative ${player.position === "left" || player.position === "right" ? "flex flex-col" : "flex flex-row"}`}>
        {Array.from({ length: player.cards }).map((_, index) => {
          const totalCards = player.cards;
          const middleIndex = (totalCards - 1) / 2;
          const offset = index - middleIndex;

          let rotation = offset * 8;
          let translateOffset = Math.abs(offset) * 8;

          return (
            <div
              key={index}
              className={`absolute w-16 h-24 transition-all duration-300 ${
                player.position === "bottom" ? "hover:translate-y-[-30px] hover:z-50 hover:scale-110" : ""
              }`}
              style={{
                transform: player.position === "bottom"
                  ? `translateX(${offset * 30}px) rotate(${rotation}deg) translateY(${translateOffset}px)`
                  : player.position === "top"
                  ? `translateX(${offset * 30}px) rotate(${rotation}deg) translateY(${translateOffset}px)`
                  : player.position === "left"
                  ? `translateY(${offset * 30}px) rotate(${rotation}deg) translateX(${translateOffset}px)`
                  : `translateY(${offset * 30}px) rotate(${rotation}deg) translateX(${-translateOffset}px)`,
                zIndex: index,
                left: player.position === "bottom" || player.position === "top" ? "50%" : "0",
                top: player.position === "left" || player.position === "right" ? "50%" : "0",
              }}
            >
              <div className={`relative w-full h-full rounded-lg border-2 border-white shadow-[0_8px_20px_rgba(0,0,0,0.8)] ${
                player.position === "bottom"
                  ? "bg-gradient-to-br from-[#8208da] to-[#a7f641]"
                  : "bg-gradient-to-br from-[#1a0a2e] to-[#0f0520]"
              }`}
              style={{
                boxShadow: "0 8px 20px rgba(0,0,0,0.8), inset 0 2px 4px rgba(255,255,255,0.1)"
              }}>
                {player.position === "bottom" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-bebas text-[40px] text-white drop-shadow-lg">
                      {index + 1}
                    </span>
                  </div>
                )}
                {player.position !== "bottom" && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-10 rounded border border-white/30 bg-white/10"></div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative w-full h-screen bg-[url('/assets/table.png')] bg-cover bg-center text-white overflow-hidden">

      <div className="relative w-full h-full flex items-center justify-center">

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[600px] h-[600px] relative">

            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-[50%]">
              <div className="text-center mb-4">
                <p className="font-bebas text-[24px] text-[#a7f641]">{players[0].name}</p>
                <p className="text-[14px] text-[#d5cccc]">{players[0].cards} cards</p>
              </div>
              <div className="perspective-1000">
                {renderPlayerCards(players[0])}
              </div>
            </div>


            <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-[120px]">
              <div className="flex items-center gap-8">
                <div style={{
                  perspective: "1000px",
                  transformStyle: "preserve-3d",
                  width: "200px",
                  height: "200px"
                }}>
                  <div style={{
                    transform: "rotateY(-70deg) rotateZ(90deg) rotateX(10deg)",
                    transformStyle: "preserve-3d",
                    position: "relative",
                    width: "100%",
                    height: "100%"
                  }}>
                    {renderPlayerCards(players[1])}
                  </div>
                </div>
                <div className="text-center">
                  <p className="font-bebas text-[24px] text-[#f4f940]">{players[1].name}</p>
                  <p className="text-[14px] text-[#d5cccc]">{players[1].cards} cards</p>
                </div>
              </div>
            </div>


            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-[120px]">
              <div style={{
                perspective: "1000px",
                transformStyle: "preserve-3d",
                width: "200px",
                height: "200px",
                margin: "0 auto"
              }}>
                <div style={{
                  transform: "rotateX(50deg) rotateZ(180deg)",
                  transformStyle: "preserve-3d",
                  position: "relative",
                  width: "100%",
                  height: "100%"
                }}>
                  {renderPlayerCards(players[2])}
                </div>
              </div>
              <div className="text-center mt-8">
                <p className="font-bebas text-[24px] text-[#da0882]">{players[2].name}</p>
                <p className="text-[14px] text-[#d5cccc]">{players[2].cards} cards</p>
              </div>
            </div>


            <div className="absolute right-0 top-1/2 transform -translate-y-1/2 translate-x-[120px]">
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <p className="font-bebas text-[24px] text-[#8208da]">{players[3].name}</p>
                  <p className="text-[14px] text-[#d5cccc]">{players[3].cards} cards</p>
                </div>
                <div style={{
                  perspective: "1000px",
                  transformStyle: "preserve-3d",
                  width: "200px",
                  height: "200px"
                }}>
                  <div style={{
                    transform: "rotateY(70deg) rotateZ(-90deg) rotateX(10deg)",
                    transformStyle: "preserve-3d",
                    position: "relative",
                    width: "100%",
                    height: "100%"
                  }}>
                    {renderPlayerCards(players[3])}
                  </div>
                </div>
              </div>
            </div>


            <div className="absolute inset-0 flex items-center justify-center gap-12">

              <div className="relative group cursor-pointer">
                <div className="w-32 h-44 bg-[#1a0a2e] rounded-lg border-2 border-[#8208da] shadow-[0_8px_20px_rgba(0,0,0,0.8)] flex items-center justify-center group-hover:scale-105 transition-all duration-300">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8208da] to-[#a7f641] flex items-center justify-center mb-2 mx-auto">
                      <span className="font-bebas text-[32px] text-white">?</span>
                    </div>
                    <p className="font-bebas text-[16px] text-[#d5cccc]">DRAW</p>
                  </div>
                </div>
              </div>


              <div className="relative">
                <div className="w-32 h-44 bg-gradient-to-br from-[#da0882] to-[#f4f940] rounded-lg border-2 border-white shadow-[0_8px_20px_rgba(0,0,0,0.8)] flex items-center justify-center">
                  <div className="text-center">
                    <span className="font-bebas text-[80px] text-white">7</span>
                  </div>
                </div>
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
                  <p className="font-bebas text-[16px] text-[#a7f641]">LAST CARD</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
