import { Server, Socket } from "socket.io";
import jwt from 'jsonwebtoken';
import { JwtPayload } from "jsonwebtoken"; 
import cookie from 'cookie';

interface userdata extends JwtPayload{
  user_id: number;
  username: string;
  avatar: string | null;
} 

export default  function registerAuthHandlers(io: Server) {
 io.use((socket, next) => {
  try {

    const cookies = cookie.parse(socket.handshake.headers.cookie || '');
    const token = cookies.token;

    if (!token) return next(new Error('Not authenticated'));

    const user = jwt.verify(token, process.env.JWT_SECRET as string) as userdata ;

    socket.data.user = {
      id: user.user_id,
      username: user.username,
      avatar: user.avatar ?? null,
    } 
    next(); 
  } 
  catch (error) { 
    next(new Error('Invalid or expired token'));
  }
  });
}