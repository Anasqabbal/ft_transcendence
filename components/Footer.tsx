'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="relative w-full py-4 sm:py-6 md:py-8 mt-auto overflow-hidden">
      <div className="absolute inset-0 z-0 w-full h-full">
        <Image
          src="/assets/foooter.jpg"
          alt="Footer Background"
          fill
          sizes="100vw"
          className="object-cover object-center"
          style={{ width: '100%', height: '100%' }}
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-2 sm:gap-3 md:gap-4 px-4">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6 text-xs sm:text-sm text-white/80">
          <Link 
            href="/privacy-policy" 
            className="hover:text-white transition-colors duration-200"
          >
            Privacy Policy
          </Link>
          <span className="hidden sm:block h-4 w-px bg-white/40" aria-hidden="true" />
          <Link 
            href="/terms-of-service" 
            className="hover:text-white transition-colors duration-200"
          >
            Terms of Service
          </Link>
        </div>

        <div className="text-center text-white/60 text-xs sm:text-sm">
          © 2026 Card Craze • All rights reserved.
        </div>
      </div>
    </footer>
  );
}
