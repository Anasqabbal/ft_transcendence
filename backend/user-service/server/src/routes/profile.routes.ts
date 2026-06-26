import { Router } from "express";
import type { Request, Response } from "express";
import { User } from "../models/User";

export const profileRouter = Router();

profileRouter.get("/profile", async (req: Request, res: Response) => {

  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ success: false, message: "Missing userId parameter" });
  }
  const id = Number(userId);
  if (isNaN(id)) {
    return res.status(400).json({ success: false, message: "Invalid userId parameter" });
  }
  try { 
      const user = await User.findOne({
        attributes: { exclude: ["password", "email", "intra_auth"] },
        where: { user_id: id }
      });
      res.status(200).json({
          success: true,
          data: user
      });
  } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Database error" });
  }
});