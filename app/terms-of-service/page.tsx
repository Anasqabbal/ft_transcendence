'use client';

import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import Image from 'next/image';

export default function TermsOfServicePage() {
  return (
    <div className="relative w-full min-h-screen bg-black text-white flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <Image
          src="/assets/bg22.jpg"
          alt="Background"
          fill
          className="object-cover object-center"
          priority
        />
      </div>

      <Navbar activePage="null" />

      <div className="relative z-10 mx-auto max-w-4xl pt-8 px-4 sm:px-6 md:px-8 pb-12 flex-grow">
        <div className="bg-[rgba(0,0,0,0.7)] backdrop-blur-sm rounded-lg border-2 border-[#a7f641] shadow-[0_0_20px_rgba(167,246,65,0.3)] p-6 sm:p-8 md:p-10">
          <h1 className="font-bebas text-[36px] sm:text-[44px] md:text-[52px] text-[#a7f641] leading-none mb-6">
            Terms of Service
          </h1>
          <p className="text-white/60 text-sm mb-8">Last updated: March 11, 2026</p>

          <div className="space-y-8 text-[15px] sm:text-[16px] leading-relaxed text-white/80">
            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">1. Acceptance of Terms</h2>
              <p>
                By accessing and using Card Craze (&quot;the Platform&quot;), you agree to be bound by these Terms of Service.
                If you do not agree with any part of these terms, you must not use the Platform.
                Card Craze is a multiplayer gaming platform developed as part of the 42 school curriculum.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">2. User Accounts</h2>
              <ul className="list-disc list-inside space-y-2 pl-2">
                <li>You must provide accurate and complete information when creating an account.</li>
                <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
                <li>You must be at least 13 years of age to create an account.</li>
                <li>Each person may only maintain one active account.</li>
                <li>You may delete your account at any time through the settings page.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">3. Acceptable Use</h2>
              <p className="mb-3">When using Card Craze, you agree NOT to:</p>
              <ul className="list-disc list-inside space-y-2 pl-2">
                <li>Use the platform for any illegal or unauthorized purpose.</li>
                <li>Attempt to exploit, hack, or disrupt the platform&apos;s services or infrastructure.</li>
                <li>Harass, abuse, or send threatening messages to other users.</li>
                <li>Use automated tools, bots, or scripts to interact with the platform.</li>
                <li>Impersonate other users or misrepresent your identity.</li>
                <li>Attempt to gain unauthorized access to other users&apos; accounts.</li>
                <li>Intentionally exploit bugs or glitches in games for unfair advantage.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">4. Games & Fair Play</h2>
              <p>
                Card Craze offers multiplayer games including UNO and Tic-Tac-Toe. By participating in games,
                you agree to play fairly and respect other players. Game results, statistics, and rankings
                are tracked automatically. We reserve the right to reset or adjust statistics in cases of
                verified exploitation or abuse.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">5. Chat & Communication</h2>
              <p>
                The platform provides real-time chat functionality. You are solely responsible for the content
                of your messages. We reserve the right to moderate or restrict chat access for users who
                violate these terms. You may block other users to prevent unwanted communication.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">6. Intellectual Property</h2>
              <p>
                Card Craze is an educational project developed as part of the 42 school curriculum.
                The platform and its original content, features, and functionality are the collective work of the
                development team. All game rules and mechanics for existing card games belong to their respective
                rights holders.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">7. Account Termination</h2>
              <p>
                We reserve the right to suspend or terminate your account if you violate these Terms of Service.
                You may also delete your own account at any time through the settings page. Upon deletion,
                your personal data will be removed, though anonymized game statistics may be retained.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">8. Disclaimers</h2>
              <p>
                Card Craze is provided &quot;as is&quot; without warranties of any kind, either express or implied.
                This is an educational project and is not intended for commercial use.
                We do not guarantee uninterrupted or error-free operation of the platform. We are not responsible
                for any data loss that may occur.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">9. Changes to Terms</h2>
              <p>
                We may modify these Terms of Service at any time. Changes will be reflected on this page
                with an updated &quot;Last updated&quot; date. Your continued use of the Platform after changes
                constitutes acceptance of the revised terms.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">10. Contact</h2>
              <p>
                If you have any questions about these Terms of Service, please contact the development team
                through the project&apos;s GitHub repository.
              </p>
            </section>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
