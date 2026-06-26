import { Response, NextFunction } from "express";
import { AuthRequest, UserPayload } from "../types";
import { verifyAccessToken } from "../utils/token";

export async function auth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token =
      req.cookies?.token ||
      req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      res.status(401).json({ validation: false, error: "no_token" });
      return;
    }

    const decoded = await verifyAccessToken(token);

    req.user = {
      user_id: decoded.user_id,
      username: decoded.username,
    } as UserPayload;

    next();
  } catch (error) {
    res.status(401).json({ validation: false, error: "token_expired" });
  }
}
