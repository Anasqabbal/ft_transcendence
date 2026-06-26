import { Router } from "express";
import type { Response } from "express";
import { User } from "../models/User";
import { Game } from "../models/Game";
import type { UserPayload, AuthRequest  } from "../types";
import { auth } from "../middleware/auth";
import { Op } from "sequelize";

export const matchRouter = Router();

matchRouter.get("/recent_matches", auth, async (req: AuthRequest, res: Response) => {
  try {
    const userData = req.user as UserPayload;
    const gameType = req.query.gameType as string;
    if (!userData || !userData.user_id) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const whereClause: any = {
      [Op.or]: [
        { player1_id: userData.user_id },
        { player2_id: userData.user_id },
        { player3_id: userData.user_id },
        { winner_id: userData.user_id },
      ],
    };
    if (gameType) {
      whereClause.game_type = gameType;
    }

    const recentMatches = await Game.findAll({
      where: whereClause,
      order: [["created_at", "DESC"]],
      limit: 6,
      include: [
        { model: User, as: "player1", attributes: ["username"] },
        { model: User, as: "player2", attributes: ["username"] },
        { model: User, as: "player3", attributes: ["username"] },
        { model: User, as: "winner", attributes: ["username"] },
      ],
    });

    const formattedMatches = recentMatches.map((match) => {

      const result =
        match.winner_id === userData.user_id
          ? "win"
          : "loss";

        const opponentNames: string[] = [];
        if (match.player1 && match.player1_id !== userData.user_id)
          opponentNames.push(match.player1.username);
        if (match.player2 && match.player2_id !== userData.user_id)
          opponentNames.push(match.player2.username);
        if (match.player3 && match.player3_id !== userData.user_id)
          opponentNames.push(match.player3.username);
        if (match.winner && match.winner_id !== userData.user_id)
          opponentNames.push(match.winner.username);

      return {
        opponentNames: opponentNames.join(", "),
        result,
        date: match.created_at.toLocaleDateString(),
        time: match.created_at.toLocaleTimeString(),
        gameScore: result === "win" ? "+5" : "-5",
      };
    });

    res.status(200).json({ matches: formattedMatches });
  } catch (error) {
    console.error("[API] Error in /recent_matches:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
