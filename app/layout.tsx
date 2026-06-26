import type { Metadata } from "next";
import { Bebas_Neue } from "next/font/google";
import "./globals.css";

import { SocketProvider } from "@/context/SocketContext";
import GlobalInviteModal from "@/components/chat/GlobalInviteModal";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

export const metadata: Metadata = {
  title: "User Dashboard",
  description: "Gaming Dashboard Interface",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${bebas.variable} antialiased bg-black`}>
        <SocketProvider>
          <GlobalInviteModal />
          {children}
        </SocketProvider>
      </body>
    </html>
  );
}
