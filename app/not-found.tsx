import Link from 'next/link'
import Image from 'next/image';

export default function NotFound() {


  return (
    <div className="relative w-full min-h-screen bg-black z-40">

      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/assets/background4.png"
          alt="Background"
          fill
          className="object-cover"
          priority
        />
      </div>


      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen gap-10">

        <h1 className="font-bebas text-[#a7f641] text-[48px] sm:text-[64px] lg:text-[80px]">
          404 - Page Not Found
        </h1>

        <Link href="/home">
          <button
            className="
              relative
              py-6 sm:py-8
              px-20
              rounded-lg
              border-2
              bg-[url('/assets/butt.png')]
              bg-cover
              bg-center
              border-[#a7f641]
              shadow-[0_0_20px_rgba(167,246,65,0.5)]
              transition-all
              duration-300
              hover:scale-105
              hover:shadow-[0_0_35px_rgba(167,246,65,0.9)]
            "
          >
            <span className="font-bebas text-black text-[26px] sm:text-[32px]">
              BACK TO HOME
            </span>
          </button>
        </Link>

      </div>
    </div>
  );

}