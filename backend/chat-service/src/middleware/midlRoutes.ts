import { Response, NextFunction, Request } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

interface UserData extends JwtPayload {
  user_id: number;
  username: string;
  avatar: string | null;
}

interface AuthRequest extends Request {
  user?: UserData;
}

export function authR(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token =
      req.cookies?.token ||
      req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ validation: false, error: "no_token" });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET as string
    ) as UserData;
    req.user = {
      user_id: decoded.user_id,
      username: decoded.username,
      avatar: decoded.avatar ?? null,
    };

    next();
  } catch {
    return res.status(401).json({ validation: false, error: "token_expired" });
  }
}