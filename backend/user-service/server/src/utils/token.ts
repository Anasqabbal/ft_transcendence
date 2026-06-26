import jwt from "jsonwebtoken";
import { getJwtSecretFromVault, getJwtRefreshSecretFromVault } from "./vault";
import type { Response } from "express";

export interface TokenPayload {
  user_id: number;
  username: string;
  avatar?: string;
}

export function setTokenCookies(res: Response, accessToken: string, refreshToken: string) {
  res.cookie("token", accessToken, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
    maxAge: 10 * 60 * 1000, 
  });

  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    sameSite: "none",
    secure: true,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, 
  });
}

export function clearTokenCookies(res: Response) {
  res.clearCookie("token", { path: "/", sameSite: "none", secure: true });
  res.clearCookie("refresh_token", { path: "/", sameSite: "none", secure: true });
}

export async function generateAccessToken(payload: TokenPayload): Promise<string> {
  const secret = await getJwtSecretFromVault();
  if (!secret) throw new Error("JWT_SECRET is missing from Vault");
  return jwt.sign(payload, secret, { expiresIn: "10m" });
}

export async function generateRefreshToken(payload: TokenPayload): Promise<string> {
  const secret = await getJwtRefreshSecretFromVault();
  if (!secret) throw new Error("JWT_REFRESH_SECRET is missing from Vault");
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

export async function verifyAccessToken(token: string): Promise<TokenPayload> {
  const secret = await getJwtSecretFromVault();
  if (!secret) throw new Error("JWT_SECRET is missing from Vault");
  return jwt.verify(token, secret) as TokenPayload;
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload> {
  const secret = await getJwtRefreshSecretFromVault();
  if (!secret) throw new Error("JWT_REFRESH_SECRET is missing from Vault");
  return jwt.verify(token, secret) as TokenPayload;
}