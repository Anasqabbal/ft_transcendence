import { Router } from "express";
import type { Response , Request  } from "express";
import { User } from "../models/User";
import { Op } from "sequelize";
import { authR } from "../middleware/midlRoutes";
import { otherUserQuerySchema } from "../schemas/userSchemas";
import { JwtPayload } from "jsonwebtoken";

interface UserData extends JwtPayload {
  user_id: number;
  username: string;
  avatar: string | null;
}

interface AuthRequest extends Request {
  user?: UserData;
}
export const userRouter = Router();

userRouter.get("/otherUser", authR, async (req: Request, res: Response) => {
  try {

    const parsed = otherUserQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
      });
    }

    const myId = Number(parsed.data.me);

    const users_list = await User.findAll({
      where: {
        user_id: {
          [Op.ne]: myId,
        },
      },
    });

    res.status(200).json({
      success: true,
      data: users_list,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});

userRouter.get("/me", authR, async (req: AuthRequest, res: Response) => {
  try {
    const userData = req.user as UserData;

    if (!userData || !userData.user_id) {
      console.log("No user data in request");
      res.status(401).json({ success: false, error: "Unauthorized" });
      return;
    }
    const user = await User.findByPk(userData.user_id);

    if (!user) {
      console.log(`[API] User ${userData.user_id} not found in DB!`);
      res.sendStatus(401).json({ success: false, error: "User not found" });
      return;
    }
    console.log(`User ${userData.username} authenticated successfully`);
    res.status(200).json({ success: true, user: user });
  } catch (error) {
    console.error("[API] Error in /me:", error);
    res.sendStatus(500).json({ success: false, error: "Internal server error" });
  }
});