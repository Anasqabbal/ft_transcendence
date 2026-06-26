'use client';

import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import Image from 'next/image';

export default function PrivacyPolicyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-white/60 text-sm mb-8">Last updated: March 11, 2026</p>

          <div className="space-y-8 text-[15px] sm:text-[16px] leading-relaxed text-white/80">
            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">1. Introduction</h2>
              <p>
                Welcome to Card Craze (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;). This Privacy Policy explains how we collect,
                use, disclose, and safeguard your information when you use our multiplayer gaming platform.
                By accessing or using Card Craze, you agree to the terms of this Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">2. Information We Collect</h2>
              <p className="mb-3">We collect the following types of information:</p>
              <ul className="list-disc list-inside space-y-2 pl-2">
                <li><strong className="text-white">Account Information:</strong> Username, email address, and securely hashed password when you register.</li>
                <li><strong className="text-white">OAuth Data:</strong> If you log in via 42 Intra, we receive your login name, email, and profile image from the OAuth provider.</li>
                <li><strong className="text-white">Game Data:</strong> Match results, scores, rankings, and game statistics to provide leaderboards and track your progress.</li>
                <li><strong className="text-white">Chat Data:</strong> Messages sent through our real-time chat system for the purpose of delivering them to intended recipients.</li>
                <li><strong className="text-white">Profile Data:</strong> Avatar images, banners, and other profile customization data you choose to upload.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">3. How We Use Your Information</h2>
              <ul className="list-disc list-inside space-y-2 pl-2">
                <li>To create and manage your user account.</li>
                <li>To facilitate real-time multiplayer games and chat functionality.</li>
                <li>To maintain leaderboards, rankings, and match history.</li>
                <li>To enable friend and social features (friend requests, blocking).</li>
                <li>To improve and optimize the platform performance and user experience.</li>
                <li>To ensure the security of the platform and prevent abuse.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">4. Data Storage & Security</h2>
              <p>
                Your data is stored securely using industry-standard practices. Passwords are hashed using bcrypt
                with salt rounds before storage. Sensitive secrets (JWT keys, SSL certificates) are managed
                through HashiCorp Vault. All communication between your browser and our servers is encrypted via HTTPS.
                We utilize a Web Application Firewall (ModSecurity) with OWASP rules to protect against common web attacks.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">5. Data Sharing</h2>
              <p>
                We do not sell, trade, or rent your personal information to third parties. Your data is only shared in the
                following circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-2 mt-3">
                <li>With other users as necessary for game and social features (e.g., your username and avatar are visible to other players).</li>
                <li>If required by law or legal process.</li>
                <li>To protect the rights, safety, and security of our platform and users.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">6. Your Rights</h2>
              <p>You have the right to:</p>
              <ul className="list-disc list-inside space-y-2 pl-2 mt-3">
                <li>Access and update your account information through the settings page.</li>
                <li>Delete your account and associated data at any time.</li>
                <li>Block other users to prevent them from contacting you.</li>
                <li>Request information about the data we hold about you.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">7. Cookies</h2>
              <p>
                We use HTTP-only cookies to manage your authentication session (access tokens and refresh tokens).
                These cookies are essential for the functioning of the platform and cannot be disabled while using the service.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">8. Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. Any changes will be reflected on this page
                with an updated &quot;Last updated&quot; date. Continued use of the platform after changes constitutes
                acceptance of the revised policy.
              </p>
            </section>

            <section>
              <h2 className="font-bebas text-[22px] sm:text-[26px] text-[#f4f940] mb-3">9. Contact</h2>
              <p>
                If you have questions about this Privacy Policy, please reach out to the development team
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
