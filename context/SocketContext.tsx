"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { chat_api } from "@/lib/chat_api";
import { AuthMeSchema } from "@/app/chat/chat-schemas";

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [user, setUser] = useState<any>(null);

  const PUBLIC_ROUTES = ["/user-m", "/"];

  const fetchUser = async () => {
    try {
      const res = await chat_api.get("/me");
      const parsed = AuthMeSchema.safeParse(res.data);
      if (parsed.success && parsed.data.success) {
        setUser(parsed.data.user);
      } else if (!parsed.success) {
        console.error("[SocketProvider] Invalid user payload", parsed.error.flatten());
      } else {
        console.error("Failed to fetch user:", res.status);
      }
    } catch (err: any) {
      console.error("Error fetching user:", err);
      if (
        err?.response?.status === 401 &&
        typeof window !== "undefined" &&
        !PUBLIC_ROUTES.some(r => window.location.pathname === r || window.location.pathname.startsWith(r + "/"))
      ) {
        window.location.href = "/user-m";
      }
    }
  };

  if (!user) {
    if (typeof window === "undefined" || !PUBLIC_ROUTES.some(r => window.location.pathname === r || window.location.pathname.startsWith(r + "/"))) {
      fetchUser();
    }
  }

  useEffect(() => {
    if (user) {
      const newSocket = io(process.env.NEXT_PUBLIC_URL!, {
        path: "/chat-socket",
        transports: ["websocket"],
      });

      newSocket.on("connect", () => {
        console.log("[SocketProvider] Socket Connected! ID:", newSocket.id);
      });

      newSocket.on("connect_error", (err) => {
        console.error("[SocketProvider] Connection Error:", err.message);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);