import { JwtPayload } from "jsonwebtoken";

export interface UserData extends JwtPayload {
  user_id: number;
  username: string;
  avatar: string | null; 
}