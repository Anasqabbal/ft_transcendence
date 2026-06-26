import { Server, Socket } from "socket.io";
import jwt from 'jsonwebtoken';
import cookie from 'cookie';
import type { JwtPayload } from "jsonwebtoken";
import { getJwtSecretFromVault } from "../utils/vault";

interface userdata extends JwtPayload {
  user_id: number;
  username: string;
  avatar: string | null;
}

export default function registerAuthHandlers(io: Server) {
  io.use(async (socket, next) => {
    try {

      const cookies = cookie.parse(socket.handshake.headers.cookie || '');
      const token = cookies.token;

      if (!token) return next(new Error('Not authenticated'));

      const secret = await getJwtSecretFromVault();
      const user = jwt.verify(token, secret) as userdata;

      socket.data.user = {
        id: user.user_id,
        username: user.username,
        avatar: user.avatar ?? null,
      }
      console.log("JWT verified for socket:", socket.id, "user:", user);
      next();
    }
    catch (error) {
      next(new Error('Invalid or expired token'));
    }
  });
}
