import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative w-full min-h-screen bg-black text-white overflow-auto flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/assets/homebg.png"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
      </div>
      <div className="absolute top-15 left-1/2 -translate-x-1/2 z-20">
        <Image
          src="/assets/cardcrase.png"
          alt="Logo"
          width={400}
          height={50}
          className="object-contain w-[250px] sm:w-[300px] md:w-[350px] lg:w-[400px]"
        />
      </div>

      <div className="relative z-20 flex-grow flex items-center justify-center lg:justify-end min-h-screen px-4 sm:px-8 lg:pr-20 py-10">
        <div className="flex flex-col gap-1 group/container">

          <Link href="/play" className="relative group/item cursor-pointer w-[280px] sm:w-[300px] md:w-[320px] lg:w-[350px] h-[200px] overflow-visible transition-all duration-300 ease-out group-hover/container:scale-90 group-hover/container:opacity-60 hover:!scale-110 hover:!opacity-100 hover:!-translate-x-4 lg:hover:!-translate-x-12 hover:z-50">
            <div className="relative w-full h-[200px] sm:h-[220px] md:h-[240px] lg:h-[250px] flex items-center justify-center pointer-events-none">
              <div className="relative w-full h-full transition-all duration-300 group-hover/item:opacity-0 pointer-events-auto">
                <Image
                  src="/assets/frame1.png"
                  alt="Frame 1"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="absolute w-[400px] sm:w-[450px] md:w-[480px] lg:w-[500px] h-[240px] sm:h-[270px] md:h-[290px] lg:h-[300px] opacity-0 group-hover/item:opacity-100 transition-all duration-300 pointer-events-none">
                <Image
                  src="/assets/frame2.png"
                  alt="Frame 1 Hover"
                  fill
                  className="object-contain drop-shadow-2xl"
                />
              </div>
              <div className="absolute bottom-[px] left-[150px] sm:left-[165px] md:left-[180px] lg:left-[190px] z-10 pointer-events-none">
                <p className="font-bebas text-[60px] sm:text-[70px] md:text-[75px] lg:text-[80px] text-[#f4f940] group-hover/item:text-black transition-colors duration-300">
                  PLAY
                </p>
              </div>
            </div>
          </Link>

          <Link href="/leaderboard" className="relative group/item cursor-pointer w-[280px] sm:w-[300px] md:w-[320px] lg:w-[350px] h-[200px] overflow-visible transition-all duration-300 ease-out group-hover/container:scale-90 group-hover/container:opacity-60 hover:!scale-110 hover:!opacity-100 hover:!-translate-x-4 lg:hover:!-translate-x-12 hover:z-50">
            <div className="relative w-full h-[200px] sm:h-[220px] md:h-[240px] lg:h-[250px] flex items-center justify-center pointer-events-none">
              <div className="relative w-full h-full transition-all duration-300 group-hover/item:opacity-0 pointer-events-auto">
                <Image
                  src="/assets/frameleader1.png"
                  alt="Frame Leader 1"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="absolute w-[400px] sm:w-[450px] md:w-[480px] lg:w-[500px] h-[240px] sm:h-[270px] md:h-[290px] lg:h-[300px] opacity-0 group-hover/item:opacity-100 transition-all duration-300 pointer-events-none">
                <Image
                  src="/assets/frameleader2.png"
                  alt="Frame Leader 1 Hover"
                  fill
                  className="object-contain drop-shadow-2xl"
                />
              </div>
              <div className="absolute bottom-[60px] left-[150px] sm:left-[165px] md:left-[170px] lg:left-[180px] z-10 pointer-events-none">
                <p className="font-bebas text-[60px] sm:text-[70px] md:text-[75px] lg:text-[80px] text-[#f4f940] group-hover/item:text-black transition-colors duration-300">
                  RANK
                </p>
              </div>
            </div>
          </Link>

          <Link href="/chat" className="relative group/item cursor-pointer w-[280px] sm:w-[300px] md:w-[320px] lg:w-[350px] h-[200px] overflow-visible transition-all duration-300 ease-out group-hover/container:scale-90 group-hover/container:opacity-60 hover:!scale-110 hover:!opacity-100 hover:!-translate-x-4 lg:hover:!-translate-x-12 hover:z-50">
            <div className="relative w-full h-[200px] sm:h-[220px] md:h-[240px] lg:h-[250px] flex items-center justify-center pointer-events-none">
              <div className="relative w-full h-full transition-all duration-300 group-hover/item:opacity-0 pointer-events-auto">
                <Image
                  src="/assets/framechat1.png"
                  alt="Frame Chat 1"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="absolute w-[400px] sm:w-[450px] md:w-[480px] lg:w-[500px] h-[240px] sm:h-[270px] md:h-[290px] lg:h-[300px] opacity-0 group-hover/item:opacity-100 transition-all duration-300 pointer-events-none">
                <Image
                  src="/assets/framechat2.png"
                  alt="Frame Chat 1 Hover"
                  fill
                  className="object-contain drop-shadow-2xl"
                />
              </div>
              <div className="absolute bottom-[60px] left-[150px] sm:left-[165px] md:left-[170px] lg:left-[180px] z-10 pointer-events-none">
                <p className="font-bebas text-[60px] sm:text-[70px] md:text-[75px] lg:text-[80px] text-[#f4f940] group-hover/item:text-black transition-colors duration-300">
                  chat
                </p>
              </div>
            </div>
          </Link>

        </div>
      </div>

      <div className="relative z-20 w-full mt-auto">
        <Footer />
      </div>
    </div>
  );
}