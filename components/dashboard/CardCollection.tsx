import { Sparkles, Lock } from "lucide-react";

export function CardCollection() {
  const cards = [
    {
      name: "CYBER STRIKE",
      rarity: "Legendary",
      power: 95,
      owned: true,
      color: "#8208da",
    },
    {
      name: "NEON SHIELD",
      rarity: "Epic",
      power: 78,
      owned: true,
      color: "#a7f641",
    },
    {
      name: "VOID BLAST",
      rarity: "Rare",
      power: 65,
      owned: true,
      color: "#f4f940",
    },
    {
      name: "PLASMA EDGE",
      rarity: "Legendary",
      power: 92,
      owned: false,
      color: "#8208da",
    },
    {
      name: "GLITCH TRAP",
      rarity: "Epic",
      power: 71,
      owned: true,
      color: "#a7f641",
    },
    {
      name: "QUANTUM LEAP",
      rarity: "Rare",
      power: 58,
      owned: false,
      color: "#f4f940",
    },
  ];

  return (
    <div className="bg-[rgba(0,0,0,0.6)] p-6 rounded-lg border-2 border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.3)]">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-bebas text-[#a7f641] text-[32px] leading-none">
          CARD COLLECTION
        </h2>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#f4f940]" />
          <span className="font-bebas text-white text-[24px]">
            143/200
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {cards.map((card, index) => (
          <div
            key={index}
            className={`relative p-4 rounded-lg border-2 transition-all duration-300 ${
              card.owned
                ? "bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] cursor-pointer hover:scale-105"
                : "bg-[rgba(0,0,0,0.4)] opacity-50"
            }`}
            style={{
              borderColor: card.owned ? card.color : "rgba(255,255,255,0.2)",
              boxShadow: card.owned ? `0 0 15px ${card.color}40` : "none",
            }}
          >
            {!card.owned && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <Lock className="w-8 h-8 text-white/50" />
              </div>
            )}

            <div className={card.owned ? "" : "blur-sm"}>
              <div className="flex items-start justify-between mb-3">
                <div
                  className="px-2 py-1 rounded text-[12px] font-medium"
                  style={{
                    backgroundColor: `${card.color}40`,
                    color: card.color,
                    border: `1px solid ${card.color}`,
                  }}
                >
                  {card.rarity}
                </div>
                <div className="font-bebas text-white text-[24px] leading-none">
                  {card.power}
                </div>
              </div>

              <h3 className="font-bebas text-white text-[20px] leading-tight">
                {card.name}
              </h3>

              <div className="mt-3 h-2 bg-[rgba(255,255,255,0.1)] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${card.power}%`,
                    backgroundColor: card.color,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-white/20 grid grid-cols-4 gap-4">
        <div className="text-center">
          <p className="font-bebas text-[#8208da] text-[28px] leading-none">
            12
          </p>
          <p className="text-[#d5cccc] text-[14px] mt-1">Legendary</p>
        </div>
        <div className="text-center">
          <p className="font-bebas text-[#a7f641] text-[28px] leading-none">
            34
          </p>
          <p className="text-[#d5cccc] text-[14px] mt-1">Epic</p>
        </div>
        <div className="text-center">
          <p className="font-bebas text-[#f4f940] text-[28px] leading-none">
            67
          </p>
          <p className="text-[#d5cccc] text-[14px] mt-1">Rare</p>
        </div>
        <div className="text-center">
          <p className="font-bebas text-white text-[28px] leading-none">
            30
          </p>
          <p className="text-[#d5cccc] text-[14px] mt-1">Common</p>
        </div>
      </div>
    </div>
  );
}