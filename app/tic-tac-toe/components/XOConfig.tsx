"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { XOGameConfig, maps, colors } from "../types";

type XOConfigProps = {
	onStart: (config: XOGameConfig) => void;
};

export default function XOConfig({ onStart }: XOConfigProps) {
	const [gameType, setGameType] = useState<"online" | "offline">("online");
	const [selectedPlayers, setSelectedPlayers] = useState<number>(2);
	const [selectedMode, setSelectedMode] = useState<"classic" | "tournament">("classic");
	const [selectedMap, setSelectedMap] = useState<number>(1);
	const [selectedColor, setSelectedColor] = useState<"violet" | "pink" | "green" | "yellow">("green");
	const [selectedColor2, setSelectedColor2] = useState<"violet" | "pink" | "green" | "yellow">("pink");

	useEffect(() => {
		if (gameType === "offline") {
			setSelectedMode("classic");
		}
	}, [gameType]);

	useEffect(() => {
		if (gameType === "online" && selectedMode === "tournament") {
			setSelectedPlayers(4);
		}
	}, [selectedMode, gameType]);

	const playerOptions = [2, 3, 4];

	return (
		<div className="relative w-full min-h-screen bg-black text-white overflow-auto">

			<div className="absolute inset-0 pointer-events-none">
				<Image
					src="/assets/background4.png"
					alt="Background"
					fill
					className="object-cover object-center"
					priority
				/>
			</div>

			<Navbar activePage="play" />

			<div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-12">

				<div className="text-center mb-6 sm:mb-8 md:mb-12">
					<h1 className="font-bebas text-[#a7f641] text-[40px] sm:text-[50px] md:text-[60px] lg:text-[72px] leading-none mb-3 sm:mb-4">
						CONFIGURE YOUR GAME
					</h1>
					<p className="text-[#d5cccc] text-[14px] sm:text-[16px] md:text-[18px]">
						Choose your settings before entering the arena
					</p>
				</div>


				<div className="bg-[rgba(0,0,0,0.7)] p-4 sm:p-6 md:p-8 rounded-lg border-2 border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.3)] mb-6 sm:mb-8">
					<div className="flex items-center gap-3 mb-4 sm:mb-6">
						<h2 className="font-bebas text-[#da0782] text-[24px] sm:text-[28px] md:text-[32px] leading-none">
							GAME TYPE
						</h2>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
						<button
							onClick={() => setGameType("online")}
							className={`relative p-4 sm:p-5 md:p-6 rounded-lg border-2 transition-all duration-300 ${gameType === "online"
									? "bg-[url('/assets/butt.png')] bg-cover bg-center border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.5)]"
									: "bg-[rgba(255,255,255,0.05)] border-white/20 hover:border-[#8208da] hover:bg-[rgba(130,8,218,0.1)]"
								}`}
						>
							<div className="text-center">
								<p
									className={`font-bebas text-[24px] sm:text-[28px] md:text-[32px] leading-none mb-2 ${gameType === "online" ? "text-black" : "text-white"
										}`}
								>
									ONLINE
								</p>
								<p
									className={`text-[11px] sm:text-[12px] md:text-[13px] ${gameType === "online" ? "text-black/70" : "text-[#d5cccc]"
										}`}
								>
									Play with others
								</p>
							</div>
						</button>

						<button
							onClick={() => setGameType("offline")}
							className={`relative p-4 sm:p-5 md:p-6 rounded-lg border-2 transition-all duration-300 ${gameType === "offline"
									? "bg-[url('/assets/butt.png')] bg-cover bg-center border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.5)]"
									: "bg-[rgba(255,255,255,0.05)] border-white/20 hover:border-[#8208da] hover:bg-[rgba(130,8,218,0.1)]"
								}`}
						>
							<div className="text-center">
								<p
									className={`font-bebas text-[24px] sm:text-[28px] md:text-[32px] leading-none mb-2 ${gameType === "offline" ? "text-black" : "text-white"
										}`}
								>
									OFFLINE
								</p>
								<p
									className={`text-[11px] sm:text-[12px] md:text-[13px] ${gameType === "offline" ? "text-black/70" : "text-[#d5cccc]"
										}`}
								>
									Play with Friend
								</p>
							</div>
						</button>
					</div>
				</div>


				<div className="bg-[rgba(0,0,0,0.7)] p-4 sm:p-6 md:p-8 rounded-lg border-2 border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.3)] mb-6 sm:mb-8">

						<div className="flex items-center justify-between gap-3 mb-4 sm:mb-6">
							<div className="flex items-center  justify-between gap-3">
								<h2 className="font-bebas text-[#8208da] text-[24px] sm:text-[28px] md:text-[32px] leading-none">
									SELECT COLOR
								</h2>
								{gameType === "offline" &&  (<h2 className="font-bebas text-[#8208da] text-[24px] sm:text-[28px] md:text-[32px] leading-none"> PLAYER1 </h2>)}
								{gameType === "offline"  && (<h2 className="font-bebas text-[#8208da] text-[24px] sm:text-[28px] md:text-[32px] leading-none">PLAYER2</h2>)}
							</div>

						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">


							<button
								onClick={() => setSelectedColor("green")}
								className={`relative p-4 sm:p-5 md:p-6 rounded-lg border-2 transition-all duration-300 ${selectedColor === "green"
										? "bg-[url('/tic-tac-toe/buttg.png')] bg-cover bg-center border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.5)]"
										: "bg-[rgba(255,255,255,0.05)] border-white/20 hover:border-[#a7f641] hover:bg-[rgba(167,246,65,0.25)]"
									}`}
							>
								<div className="text-center">
									<p className={`font-bebas text-[24px] sm:text-[28px] md:text-[32px] leading-none mb-2 ${selectedColor === "green" ? "text-black" : "text-[#a7f641]"
										}`}>
										GREEN
									</p>
									<p className={`text-[11px] sm:text-[12px] md:text-[13px] ${selectedColor === "green" ? "text-black/70" : "text-[#d5cccc]"
										}`}>
										Play as Green
									</p>
								</div>
							</button>


							<button
								onClick={() => setSelectedColor("violet")}
								className={`relative p-4 sm:p-5 md:p-6 rounded-lg border-2 transition-all duration-300 ${selectedColor === "violet"
										? "bg-[url('/tic-tac-toe/buttv.png')] bg-cover bg-center border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.5)] "
										: "bg-[rgba(255,255,255,0.05)] border-white/20 hover:border-[#8208da] hover:bg-[rgba(130,8,218,0.25)]"
									}`}
							>
								<div className="text-center">
									<p className={`font-bebas text-[24px] sm:text-[28px] md:text-[32px] leading-none mb-2 ${selectedColor === "violet" ? "text-black" : "text-[#8208da]"
										}`}>
										VIOLET
									</p>
									<p className={`text-[11px] sm:text-[12px] md:text-[13px] ${selectedColor === "violet" ? "text-black/70" : "text-[#d5cccc]"
										}`}>
										Play as Violet
									</p>
								</div>
							</button>


							<button
								onClick={() => setSelectedColor("pink")}
								className={`relative p-4 sm:p-5 md:p-6 rounded-lg border-2 transition-all duration-300 ${selectedColor === "pink"
										? "bg-[url('/tic-tac-toe/buttp.png')] bg-cover bg-center border-[#da0782] shadow-[0_0_20px_rgba(218,7,130,0.5)]"
										: "bg-[rgba(255,255,255,0.05)] border-white/20 hover:border-[#da0782] hover:bg-[rgba(218,7,130,0.25)]"
									}`}

							>
								<div className="text-center">
									<p className={`font-bebas text-[24px] sm:text-[28px] md:text-[32px] leading-none mb-2 ${selectedColor === "pink" ? "text-black" : "text-[#da0782]"
										}`}>
										PINK
									</p>
									<p className={`text-[11px] sm:text-[12px] md:text-[13px] ${selectedColor === "pink" ? "text-black/70" : "text-[#d5cccc]"
										}`}>
										Play as Pink
									</p>
								</div>
							</button>


							<button
								onClick={() => setSelectedColor("yellow")}
								className={`relative p-4 sm:p-5 md:p-6 rounded-lg border-2 transition-all duration-300 ${selectedColor === "yellow"
										? "bg-[url('/tic-tac-toe/butty.png')] bg-cover bg-center border-[#ffeb3b] shadow-[0_0_20px_rgba(255,235,59,0.5)]"
										: "bg-[rgba(255,255,255,0.05)] border-white/20 hover:border-[#ffeb3b] hover:bg-[rgba(255,235,59,0.25)]"
									}`}
							>
								<div className="text-center">
									<p className={`font-bebas text-[24px] sm:text-[28px] md:text-[32px] leading-none mb-2 ${selectedColor === "yellow" ? "text-black" : "text-[#ffeb3b]"
										}`}>
										YELLOW
									</p>
									<p className={`text-[11px] sm:text-[12px] md:text-[13px] ${selectedColor === "yellow" ? "text-black/70" : "text-[#d5cccc]"
										}`}>
										Play as Yellow
									</p>
								</div>
							</button>
						</div>

				</div>


				<div className="bg-[rgba(0,0,0,0.7)] p-4 sm:p-6 md:p-8 rounded-lg border-2 border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.3)] mb-6 sm:mb-8">
					<div className="flex items-center gap-3 mb-4 sm:mb-6">
						<h2 className="font-bebas text-[#f4f940] text-[24px] sm:text-[28px] md:text-[32px] leading-none">
							SELECT ARENA
						</h2>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
						{maps.map((map) => (
							<button
								key={map.id}
								onClick={() => setSelectedMap(map.id)}
								className="group relative transition-all duration-300 hover:scale-105"
							>
								<div className="relative w-full" style={{ aspectRatio: "407/228" }}>
									<div className="absolute inset-0 flex items-center justify-center">
										<div className="relative w-[90%] h-[85%]">
											<Image
												src={map.image}
												alt={map.name}
												fill
												className="object-cover rounded-sm"
											/>
										</div>
									</div>

									<div className="absolute inset-0 z-10 pointer-events-none">
										<Image
											src={
												selectedMap === map.id || false
													? "/assets/box-frame2.png"
													: "/assets/box-frame.png"
											}
											alt="Frame"
											fill
											className={`object-contain transition-opacity duration-300 ${selectedMap === map.id ? "opacity-100" : "opacity-100 group-hover:opacity-0"
												}`}
										/>
										<Image
											src="/assets/box-frame2.png"
											alt="Frame Active"
											fill
											className={`object-contain transition-opacity duration-300 ${selectedMap === map.id ? "opacity-100" : "opacity-0 group-hover:opacity-100"
												}`}
										/>
									</div>

									{selectedMap === map.id && (
										<svg
											className="w-4 h-4 sm:w-5 sm:h-5 text-black"
											fill="none"
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth="2"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path d="M5 13l4 4L19 7"></path>
										</svg>
									)}
								</div>

								<div className="mt-2 sm:mt-3">
									<p
										className={`font-bebas text-center text-[14px] sm:text-[16px] md:text-[18px] leading-none transition-colors duration-300 ${selectedMap === map.id ? "text-[#a7f641]" : "text-white group-hover:text-[#8208da]"
											}`}
									>
										{map.name}
									</p>
								</div>
							</button>
						))}
					</div>
				</div>


				<div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
					<Link
						href="/play"
						className="flex-1 bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] border-2 border-white/20 hover:border-[#da0882] py-4 sm:py-5 rounded-lg transition-all duration-300 text-center"
					>
						<span className="font-bebas text-white text-[20px] sm:text-[24px] md:text-[28px]">
							← BACK
						</span>
					</Link>
					<button
						onClick={() =>
							onStart({
								gameType,
								map: selectedMap,
								color: selectedColor
							})
						}
						className="flex-1 bg-[url('/assets/butt.png')] bg-cover bg-center border-2 border-[#a7f641] py-4 sm:py-5 rounded-lg transition-all"
					>
						<span className="font-bebas text-black text-[20px] sm:text-[24px] md:text-[28px]">
							START GAME →
						</span>
					</button>

				</div>


				<div className="mt-6 sm:mt-8 bg-[rgba(167,246,65,0.1)] border-2 border-[#a7f641] rounded-lg p-3 sm:p-4 md:p-6">
					<div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 md:gap-8 text-center">
						<div>
							<p className="text-[#d5cccc] text-[11px] sm:text-[12px] md:text-[13px] mb-1">TYPE</p>
							<p className={`font-bebas text-[20px] sm:text-[24px] md:text-[28px] leading-none ${gameType === "online" ? "text-[#58e12a]" : "text-[#da0782]"}`}>
								{gameType.toUpperCase()}
							</p>
						</div>

						<div className="hidden sm:block w-px h-8 bg-[#a7f641]/30"></div>
						<div>
							<p className="text-[#d5cccc] text-[11px] sm:text-[12px] md:text-[13px] mb-1">ARENA</p>
							<p className="font-bebas text-[#f4f940] text-[20px] sm:text-[24px] md:text-[28px] leading-none">
								{maps.find((m) => m.id === selectedMap)?.name}
							</p>
						</div>
							<div className="hidden sm:block w-px h-8 bg-[#a7f641]/30"></div>
						<div>
							<p className="text-[#d5cccc] text-[11px] sm:text-[12px] md:text-[13px] mb-1">SELECTED COLOR</p>
							<p style={{ color: colors.find(c => c.name === selectedColor)?.value }}
								className="font-bebas text-[#ffffff] text-[20px] sm:text-[24px] md:text-[28px] leading-none">
								{selectedColor?.toUpperCase()}
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
