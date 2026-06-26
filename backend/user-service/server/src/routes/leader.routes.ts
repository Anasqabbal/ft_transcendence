import { Router } from "express";
import type { Request, Response } from "express";
import { User } from "../models/User";

export const leaderRouter = Router();

leaderRouter.get("/leader", async (req: Request, res: Response) => {

  const { gameType } = req.query;
  const excludeFields = { exclude: ["password", "banner", "email", "intra_auth", "l_loses", "l_wins", "l_level", "l_points", "l_rank", "t_loses", "t_wins", "t_level", "t_points", "t_rank"] };
  const excludeFieldsT = { exclude: ["password", "banner", "email", "intra_auth", "loses", "wins", "level", "points", "rank", "l_loses", "l_wins", "l_level", "l_points", "l_rank"] };
  let users_list;
  try { 
      if (gameType === "uno") {
       users_list = await User.findAll({
        attributes: excludeFields,
        order: [
          ["rank", "ASC"]
        ]
      });}
      else if (gameType === "tictactoe") {
        users_list = await User.findAll({
          attributes: excludeFieldsT,
          order: [
            ["t_rank", "ASC"]
          ]
        });
      }
      res.status(200).json({
          success: true,
          data: users_list
      });
  } catch (err) {
      console.error(err);
      res.status(500).json({ success: false, message: "Database error" });
  }
});