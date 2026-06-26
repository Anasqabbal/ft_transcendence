import { Router } from "express";
import type { Response } from "express";
import { auth } from "../middleware/auth";
import { User } from "../models/User";
import type { AuthRequest, UserPayload } from "../types";
import { clearTokenCookies } from "../utils/token";
import { updateUserRanks } from "../utils/uprank";

export const userRouter = Router();

userRouter.get("/me", auth, async (req: AuthRequest, res: Response) => {
  try {
    const userData = req.user as UserPayload;

    if (!userData || !userData.user_id) {
      console.log("No user data in request");
      res.status(401).json({ success: false, error: "Unauthorized" });
      return;
    }
    await updateUserRanks();
    const user = await User.findByPk(userData.user_id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      console.log(`[API] User ${userData.user_id} not found in DB!`);
      clearTokenCookies(res);
      res.status(401).json({ success: false, error: "User not found" });
      return;
    }
    console.log(`User ${userData.username} authenticated successfully`);
    res.status(200).json({ success: true, user: user });
  } catch (error) {
    console.error("[API] Error in /me:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});
