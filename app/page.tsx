'use client';

import Footer from '@/components/Footer';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function FirstPage() {
  const fullText = "Future is not loading...";
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let currentIndex = 0;
    let isPaused = false;

    const interval = setInterval(() => {
      if (isPaused) return;

      if (currentIndex <= fullText.length) {
        setDisplayedText(fullText.slice(0, currentIndex));
        currentIndex++;
      } else {
        isPaused = true;
        setTimeout(() => {
          currentIndex = 0;
          setDisplayedText('');
          isPaused = false;
        }, 2000);
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const developers = [
    { name: 'alouribi', role: 'Developer' , avatar: "/user_m/alouribi.jpg" },
    { name: 'zgtaib', role: 'Developer' , avatar: "/user_m/zgtaib.jpg" },
    { name: 'aelbouab', role: 'Developer' , avatar: "/user_m/adnan.jpg" },
    { name: 'anqabbal', role: 'Developer' , avatar: "/user_m/anqabbal.jpg" },
    { name: 'mkaoukin', role: 'Developer' , avatar: "/user_m/mkaoukin.jpg" },
  ];

  return (
    <div className="relative min-h-screen w-full bg-black text-white overflow-hidden flex flex-col">
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/US.webp"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
      </div>

      <div className="relative z-10 flex flex-col items-center flex-grow px-4 py-12">
        <div className="mt-4 mb-10 flex justify-center">
          <Image
            src="/assets/cardcrase.png"
            alt="Card Craze Logo"
            width={500}
            height={140}
            className="object-contain drop-shadow-2xl"
            priority
          />
        </div>

        <div className="flex-grow flex flex-col items-center justify-center">
          <div className="max-w-3xl text-center mb-12 space-y-4">
            <p className="font-bebas tracking-wide text-white drop-shadow-xl" style={{ fontSize: '60px', minHeight: '72px' }}>
              {displayedText}<span className="animate-pulse">|</span>
            </p>
            <p className="text-base md:text-xl leading-relaxed text-white/90 italic">
              Any similarity between this website and other existing sites is unintentional and purely a coincidence.
            </p>

          </div>

          <Link href="/home" className="group">
            <button
              className="relative px-12 py-4 text-black font-bold text-lg md:text-xl
                bg-contain bg-center bg-no-repeat
                transition-all duration-300 transform group-hover:scale-105 group-hover:-translate-y-1"
              style={{ backgroundImage: 'url(/user_m/bottun1.png)', width: '250px', height: '80px' }}
            >
              <span className="font-bebas  tracking-wide text-lg md:text-xl">
                Go to website
              </span>
            </button>
          </Link>
        </div>

        <div className="pt-16 w-full max-w-5xl">
          <div className="px-8 py-10 md:px-12 md:py-12 flex flex-col gap-6 items-center">
            <h2
              className="text-center"
              style={{
                fontFamily: 'Chakra Petch, sans-serif',
                fontSize: '1.1rem',
                color: '#9f9f9f',
                textTransform: 'uppercase',
                letterSpacing: '0.10em',
              }}
            >
              Developers
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-4 text-sm md:text-base font-semibold tracking-[0.2em] uppercase text-white">
              {developers.map((dev, index) => (
                <div key={dev.name} className="flex items-center gap-4">
                  {index !== 0 && <span className="h-6 w-px bg-white/60" aria-hidden="true" />}
                  <div className="flex items-center gap-3">
                    <Image
                      src={`${dev.avatar}`}
                      alt={`${dev.name} avatar`}
                      width={48}
                      height={48}
                      className="rounded-full"
                    />
                    <span
                      style={{
                        fontFamily: 'Chakra Petch, sans-serif',
                        fontSize: '0.9rem',
                        color: '#9f9f9f',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                      }}
                    >
                      {dev.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}