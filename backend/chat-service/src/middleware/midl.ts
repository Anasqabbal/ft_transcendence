import { Server, Socket } from "socket.io";
import jwt from 'jsonwebtoken';
import { JwtPayload } from "jsonwebtoken"; 
import cookie from 'cookie';

interface userdata extends JwtPayload{
  user_id: number;
  username: string;
  avatar: string | null;
} 

export default  function midl(io: Server) {
 io.use((socket:Socket, next) => {
  try {

    const cookies = cookie.parse(socket.handshake.headers.cookie || '');
    const token = cookies.token;

    if (!token) return next(new Error('Not authenticated'));

    const user = jwt.verify(token, process.env.JWT_SECRET as string ) as userdata ;

    socket.data.user = {
      user_id: user.user_id,
      username: user.username,
      avatar: user.avatar ?? null,
    }
    next(); 
  } 
  catch (error) { 
  console.error("Error in auth middleware for socket:", socket.id, error);  
    next(new Error('Invalid or expired token'));
  }
  });
}