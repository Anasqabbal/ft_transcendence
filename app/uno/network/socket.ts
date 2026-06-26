"use client";
import { io, Socket } from "socket.io-client";

const UNO_WS_URL = process.env.NEXT_PUBLIC_URL;

export const socket:Socket = io(UNO_WS_URL, {
  autoConnect: false,
  path: "/unosocket",
  withCredentials: true,
});

