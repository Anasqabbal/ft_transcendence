import { Router } from "express";
import type { Request, Response } from "express";
import { User } from "../models/User";
import { Game } from "../models/Game";
import type { UserAttributes, UserPayload, AuthRequest  } from "../types";
import { registerSchema, editSchema } from "../schemas/validation";
import { auth } from "../middleware/auth";
import bcrypt from "bcrypt";
import { getIntraSecretsFromVault } from "../utils/vault";
import { publishUserFinished } from "../consumers/userPublisher";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  TokenPayload,
  setTokenCookies,
  clearTokenCookies,
} from "../utils/token";

export const authRouter = Router();

const SALT_ROUNDS = 10;

authRouter.post("/login", async (req: Request, res: Response) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ where: { username } });

    if (!user) {
      res.status(401).json({ validation: false , error: "user not found"});
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ validation: false , error: "password incorrect"});
      return;
    }

    const payload: TokenPayload = {
      user_id: user.get("user_id") as number,
      username: user.get("username") as string,
      avatar: user.get("img") as string,
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    setTokenCookies(res, accessToken, refreshToken);

    res.status(200).json({ validation: true });
  } catch (err) {
    console.error("[Login] Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

authRouter.post("/register", async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      validation: false,
      error: parsed.error.issues.length > 0 ? parsed.error.issues[0].message : "Validation Failed",
      details: parsed.error.format(),
    });
    return;
  }
  const { username, email, password } = parsed.data;

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ username, email, password: hashedPassword });

    await publishUserFinished(user.user_id, user.username, user.img, "register");

    res.status(201).json({ validation: true });
  } catch (err: any) {
    if (err?.name === "SequelizeUniqueConstraintError") {
      res.status(409).json({
        validation: false,
        error: "Duplicate Username or Email",
      });
      return;
    }
    res.status(500).json({ validation: false, error: "DB_error" });
  }
});

authRouter.post("/refresh", async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refresh_token;

  if (!refreshToken) {
    res.status(401).json({ validation: false, error: "no_refresh_token" });
    return;
  }

  try {
    const decoded = await verifyRefreshToken(refreshToken);

    const payload: TokenPayload = {
      user_id: decoded.user_id,
      username: decoded.username,
      avatar: decoded.avatar,
    };

    const newAccessToken = await generateAccessToken(payload);

    setTokenCookies(res, newAccessToken, refreshToken);
    res.status(200).json({ validation: true, token: newAccessToken, refresh_token: refreshToken });
  } catch (error) {
    console.error("[Refresh] Error:", error);
    clearTokenCookies(res);
    res.status(401).json({ validation: false, error: "refresh_token_expired" });
  }
});

authRouter.post("/logout", auth, async (req: AuthRequest, res: Response) => {
  clearTokenCookies(res);
  res.status(200).json({ validation: true });
});

authRouter.get("/callback", async (req: Request, res: Response) => {
  const code = req.query.code as string;

  if (!code) {
    res.status(400).json({ error: "Authorization code missing" });
    return;
  }

  try {
    const intraSecrets = await getIntraSecretsFromVault();
    if (!intraSecrets || !intraSecrets.uid || !intraSecrets.secret) {
      throw new Error("Missing Intra secrets from Vault");
    }

    const tokenResponse = await fetch(process.env.INTRA_TOKEN_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        client_id: intraSecrets.uid,
        client_secret: intraSecrets.secret,
        code,
        redirect_uri: intraSecrets.callback,
      }),
    });

    if (!tokenResponse.ok) throw new Error(`Token request failed: ${tokenResponse.status}`);

    const tokenData = (await tokenResponse.json()) as { access_token: string };

    const userResponse = await fetch(process.env.INTRA_URL!, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userResponse.ok) throw new Error(`User data failed: ${userResponse.status}`);

    const intraUser = (await userResponse.json()) as {
      login: string;
      email: string;
      image?: { link?: string };
    };

    let user = await User.findOne({ where: { username: intraUser.login } });

    if (!user) {
      const randomPassword = await bcrypt.hash(Math.random().toString(36), SALT_ROUNDS);
      user = await User.create({
        username: intraUser.login,
        email: intraUser.email,
        password: randomPassword,
        intra_auth: true,
        img: intraUser.image?.link!,
      });
    }

    const payload: TokenPayload = {
      user_id: user.user_id,
      username: user.username,
      avatar: (user.get("img") as string),
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    setTokenCookies(res, accessToken, refreshToken);
    await publishUserFinished(user.user_id, user.username, user.img, "register");

    res.redirect(`${process.env.URL}/home`);
  } catch (error) {
    console.error("[Callback] Error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
});
