import Image from "next/image";
import React from "react";
import { XOGameConfig, maps, colors } from "../types";

interface GameSummaryProps {
    config: XOGameConfig;
    youwon?: boolean;
}

export default function GameSummary({ config, youwon }: GameSummaryProps) {
    const arenaName = maps.find((m) => m.id === config.map);

    console.log("INSIDE GAME SUMMARY: ");
    console.log(youwon);
    return (
        <div className={`mt-6 sm:mt-8 ${youwon ? "bg-[rgba(167,246,65,0.1)] border-2 border-[#a7f641]" : "bg-[rgba(246,65,65,0.1)] border-2 border-[#f64141]"}  rounded-lg p-3 sm:p-4 md:p-6`}>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 md:gap-8 text-center">


                <div>
                    <p className="text-[#d5cccc] text-[11px] sm:text-[12px] md:text-[13px] mb-1">
                        TYPE
                    </p>
                    <p
                        className={`font-bebas text-[20px] sm:text-[24px] md:text-[28px] leading-none ${config.gameType === "online" ? "text-[#58e12a]" : "text-[#da0782]"
                            }`}
                    >
                        {config.gameType.toUpperCase()}
                    </p>
                </div>

                <Divider youWon={youwon!} />


                <div>
                    <p className="text-[#d5cccc] text-[11px] sm:text-[12px] md:text-[13px] mb-1">
                        ARENA
                    </p>
                    <p className="font-bebas text-[#f4f940] text-[20px] sm:text-[24px] md:text-[28px] leading-none">
                        {arenaName?.name}
                    </p>
                </div>

                <Divider youWon={youwon!} />
                <div>
                    <p className="text-[#d5cccc] text-[11px] sm:text-[12px] md:text-[13px] mb-1"
                    >
                        COLOR
                    </p>
                    <p className="font-bebas text-[#f4f940] text-[20px] sm:text-[24px] md:text-[28px] leading-none"
                        style={{ color: colors.find(c => c.name === config.color)?.value }}
                    >
                        {config.color}
                    </p>
                </div>

            </div>
        </div>
    );
}

interface DividerProps {
    youWon: boolean;
}
function Divider({ youWon }: DividerProps) {
    return <div className={`hidden sm:block w-px h-8 ${youWon ? "bg-[#a7f641]/30" : "bg-[rgba(246,65,65,0.3)]"}`} />;
}
