
import { Color } from "@/app/uno/logic/types";
import { useEffect, useState } from "react";

const PICKER_COLORS: Color[] = ["red", "blue", "green", "yellow"];

const GLOW_COLOR: Record<Color, string> = {
  red: "rgb(239,68,68)",
  blue: "rgb(59,130,246)",
  green: "rgb(34,197,94)",
  yellow: "rgb(250,204,21)",
  wild: ""
};

export function ColorPicker({ onSelect }: { onSelect: (color: Color) => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 75);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />

      <div
        className={`relative flex flex-col items-center justify-center gap-6 transform transition-all duration-400 ease-out ${
          mounted ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
      >
        <h1 className="font-bebas text-[#58e12a] text-[48px] sm:text-[72px] lg:text-[96px] tracking-tight">
          CHOOSE A COLOR!
        </h1>

        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 lg:gap-6 xl:gap-8">
          {PICKER_COLORS.map(color => (
            <button
              key={color}
              onClick={() => onSelect(color)}
              className="w-[var(--card-w)] h-[var(--card-h)] cursor-pointer bg-cover bg-center bg-no-repeat rounded-lg sm:rounded-xl border border-white/30 transition-transform duration-200 hover:scale-110 active:scale-95"
              style={{
                backgroundImage: `url('/CARDS/picker${color}.png')`,
                filter: `drop-shadow(0 0 var(--glow-blur-max) ${GLOW_COLOR[color]})`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}