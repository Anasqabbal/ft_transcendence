

import { Socket } from "socket.io-client";

import Link from "next/link";

import { useEffect, useState } from "react";
import { UnoGameConfig } from "@/app/uno/logic/types";
import GameSummary from "./UnoSummary";

type AreYsureProps = {
    config?: UnoGameConfig;
    onCancel: () => void;
    onConfirm:()=> void;
  };

  function AreYsure({ config, onCancel, onConfirm }: AreYsureProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
      const t = setTimeout(() => setMounted(true), 50);
      return () => clearTimeout(t);
    }, []);

    return (
      <div className="fixed inset-0 z-50 bg-black/60">
        <div className="absolute inset-0 pointer-events-none backdrop-blur-sm bg-black/20" />

        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div
            className={`transform transition-all duration-500 ease-out flex flex-col items-center justify-center gap-10 ${
              mounted ? "scale-100 opacity-100" : "scale-75 opacity-0"
            }`}
          >
            {config && <GameSummary config={config} youwon={true} />}

            <h1 className="font-bebas text-[#58e12a] text-[64px] sm:text-[96px] lg:text-[128px] tracking-tight">
              ARE YOU SURE?
            </h1>


            <div className="flex gap-6">

              <Link href="/play">
              <button
              onClick={onConfirm}
              className="
                relative
                w-40 h-14
                sm:w-48 sm:h-16
                md:w-56 md:h-18
                lg:w-64 lg:h-20

                rounded-lg
                border-2
                border-[#ff2c2c]
                bg-[url('/assets/redbutt.png')]
                bg-cover bg-center

                shadow-[0_0_20px_rgba(255,44,44,0.5)]
                transition-transform transition-shadow duration-300
                hover:scale-105
                hover:shadow-[0_0_30px_rgba(255,44,44,0.7)]
                flex items-center justify-center
              "
              >
              <span
                className="
                  font-bebas
                  text-black
                  text-[22px]
                  sm:text-[26px]
                  md:text-[30px]
                  pointer-events-none
                  select-none
                "
              >
                EXIT
              </span>
              </button>
              </Link>

              <button
              onClick={onCancel}
              className="
                relative
                w-40 h-14
                sm:w-48 sm:h-16
                md:w-56 md:h-18
                lg:w-64 lg:h-20

                rounded-lg
                border-2
                border-[#a7f641]
                bg-[url('/assets/butt.png')]
                bg-cover bg-center

                shadow-[0_0_30px_rgba(167,246,65,0.7)]
                transition-transform transition-shadow duration-300
                hover:scale-105
                hover:shadow-[0_0_30px_rgba(167,246,65,0.7)]
                flex items-center justify-center
              "
              >
              <span
                className="
                  font-bebas
                  text-black
                  text-[22px]
                  sm:text-[26px]
                  md:text-[30px]
                  pointer-events-none
                  select-none
                "
              >
                CANCEL
              </span>
              </button>

            </div>
          </div>
        </div>
      </div>
    );
  }



type ExitButtonProps = {
    online?: boolean;
    config?: UnoGameConfig;
    socket?:Socket;
  };

  export default function ExitButton({ online = false, config, socket }: ExitButtonProps) {


    const [showConfirm, setShowConfirm] = useState(false);

    const handleExit = () => {
      if (online) {
        setShowConfirm(true);
        return;
      }
        window.location.href = "/play";
    };

    function handleConfirm() {

      setShowConfirm(false);

      if (socket)
      {
        socket.emit("game:leave", "leaving game");
      }
    }

    function handleCancel() {
        setShowConfirm(false);
    }

    return (
    <>
      <button
      onClick={handleExit}
      className="
      absolute
      top-[1vmin] left-[1vmin]
      z-50
      bg-center bg-no-repeat bg-contain
      cursor-pointer
      hover:scale-110
      transition-transform
    "
      style={{
        backgroundImage: "url('/assets/X.png')",
        width: "clamp(1.2rem, 3vmin, 2rem)",
        height: "clamp(1.2rem, 3vmin, 2rem)",
      }}
    />
        {showConfirm && config && (
            <AreYsure config={config} onCancel={handleCancel} onConfirm={handleConfirm}/>
        )}
    </>
    );
  }
