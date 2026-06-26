import { Router } from "express";
import type { Request, Response } from "express";
import { User } from "../models/User";
import { Game } from "../models/Game";
import type { UserAttributes, UserPayload, AuthRequest  } from "../types";
import { editSchema } from "../schemas/validation";
import { auth } from "../middleware/auth";
import bcrypt from "bcrypt";
import { publishUserFinished } from "../consumers/userPublisher";
import {
  generateAccessToken,
  generateRefreshToken,
  TokenPayload,
  setTokenCookies,
} from "../utils/token";

export const settingsRouter = Router();

const SALT_ROUNDS = 10;

settingsRouter.post("/edit_user", auth, async (req: AuthRequest, res: Response) => {
  const parsed = editSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      validation: false,
      error: parsed.error.issues.length > 0 ? parsed.error.issues[0].message : "validation_failed",
      details: parsed.error.format(),
    });
    return;
  }

  const { username, email, o_password, password } = parsed.data;

  try {
    const userData = req.user as UserPayload;

    if (!userData || !userData.user_id) {
      res.status(401).json({ validation: false, error: "unauthorized" });
      return;
    }

    const user = await User.findByPk(userData.user_id);

    if (!user) {
      res.status(404).json({ validation: false, error: "user_not_found" });
      return;
    }

    if (password && password.trim() !== "") {
      if (!o_password || o_password.trim() === "") {
        res.status(400).json({
          validation: false,
          error: "old_password_required"
        });
        return;
      }
      const isOldPasswordValid = await bcrypt.compare(o_password, user.password);

      if (!isOldPasswordValid) {
        res.status(401).json({
          validation: false,
          error: "incorrect_old_password"
        });
        return;
      }
    }

    const updateData: Partial<UserAttributes> = {
      username,
      email,
    };

    if (password && password.trim() !== "") {
      updateData.password = await bcrypt.hash(password, SALT_ROUNDS);
    }

    await User.update(updateData, {
      where: { user_id: userData.user_id }
    });

    await publishUserFinished(userData.user_id, username, user.img, "update");

    const payload: TokenPayload = {
      user_id: user.user_id,
      username: username,
      avatar: (user.get("img") as string) || "/assets/logo.png",
    };

    const accessToken = await generateAccessToken(payload);
    const refreshToken = await generateRefreshToken(payload);

    setTokenCookies(res, accessToken, refreshToken);

    res.status(200).json({ validation: true });
  } catch (error: any) {
    console.error("[API] Error in /edit_user:", error);

    if (error?.name === "SequelizeUniqueConstraintError") {
      res.status(409).json({
        validation: false,
        error: "username_or_email_already_exists",
      });
      return;
    }

    res.status(500).json({ validation: false, error: "internal_server_error" });
  }
});

settingsRouter.delete("/delete_user", auth, async (req: Request, res: Response) => {
  try {
    const { password, user_id } = req.body;

    if (!password || !user_id) {
      res.status(401).json({ validation: false, error: "unauthorized" });
      return;
    }

    const user = await User.findByPk(user_id);
    if (!user) {
      res.status(404).json({ validation: false, error: "user_not_found" });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ validation: false, error: "incorrect_password" });
      return;
    }

    await publishUserFinished(user.user_id, user.username, user.img, "delete");

    await Game.update({ player1_id: null } as any, { where: { player1_id: user_id } });
    await Game.update({ player2_id: null }, { where: { player2_id: user_id } });
    await Game.update({ player3_id: null }, { where: { player3_id: user_id } });
    await Game.update({ winner_id: null }, { where: { winner_id: user_id } });

    await User.destroy({ where: { user_id: user_id } });
    res.clearCookie("token", { path: "/", sameSite: "none", secure: true });
    res.status(200).json({ validation: true });
  } catch (error) {
    console.error("[API] Error in /delete_user:", error);
    res.status(500).json({ validation: false, error: "internal_server_error" });
  }
});
