import { Router, Request, Response } from "express";
import { Block } from "../models";
import { Op } from "sequelize";
import { Friendship } from "../models/Friendship";
import { Notification } from "../models/Notification";
import { authR } from "../middleware/midlRoutes";
import { blockSchema } from "../schemas/blockSchemas";
import { blockCheckSchema } from "../schemas/blockSchemas";
import { deleteBlockSchema } from "../schemas/blockSchemas";

export const blockRouter = Router();

blockRouter.post("/block",authR , async (
  req: Request<{}, {}, { blocker_id: number; blocked_id: number }>,
  res: Response
): Promise<void> => {
  try {

    const parsed = blockSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid body" });
      return;
    }

    const { blocker_id, blocked_id } = parsed.data;
    if (blocker_id === blocked_id) {
      res.status(400).json({ message: "Cannot block yourself" });
      return;
    }

    const check = await Block.findOne({
      where: {
        blocker_id: blocker_id,
        blocked_id: blocked_id,
      }
    });
    if (check)
    {
      console.log ("this user already blocked:",check);
      res.status(200).json({ message: "User already blocked", alreadyBlocked: true });
      return;
    }
    const block = await Block.create({
      blocker_id,
      blocked_id,
    });

    await Friendship.destroy({
      where: { user_id: blocker_id, friend_id: blocked_id },
    });
    await Friendship.destroy({
      where: { user_id: blocked_id, friend_id: blocker_id },
    });

    await Notification.destroy({
      where: {
        status: 'pending',
        [Op.or]: [
          { from_user_id: blocker_id, to_user_id: blocked_id },
          { from_user_id: blocked_id, to_user_id: blocker_id },
        ],
      } as any,
    });

    res.status(201).json(block);
    return;

} catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
    return;
  }
});

blockRouter.post("/blockChat",authR , async (
  req: Request<{}, {}, { blocker_id: number; blocked_id: number }>,
  res: Response
): Promise<void> => {
  try {
    const parsed = blockSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid body" });
      return;
    }

    const { blocker_id, blocked_id } = parsed.data;
    if (blocker_id === blocked_id) {
      res.status(400).json({ message: "Cannot block yourself" });
      return;
    }

    const block = await Block.create({
      blocker_id,
      blocked_id,
    });

    res.status(201).json(block);
    return;

} catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
    return;
  }
});

blockRouter.get("/blockCheck", async (
  req: Request<{}, {}, {}, { blocker_id: string; blocked_id: string }>,
  res: Response
): Promise<void> => {
  try {

    const parsed = blockCheckSchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid query" });
      return;
    }

    const blocker_id = Number(parsed.data.blocker_id);
    const blocked_id = Number(parsed.data.blocked_id);
    const blocks = await Block.findAll({
      where: {
        [Op.or]: [
          {
            blocker_id: Number(blocker_id),
            blocked_id: Number(blocked_id),
          },
          {
            blocker_id: Number(blocked_id),
            blocked_id: Number(blocker_id),
          },
        ],
      },
    });
    let resultat:number = 0;
    if (blocks.length)
    {
      if (blocks.length === 1)
      {
          if (blocks[0].blocker_id === Number(blocker_id))
            resultat = 1;
          else
            resultat = 2;
      }
      else
        resultat = 1;
    }

    res.status(200).json({ blocked : resultat });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

blockRouter.delete("/deleteBlock", async (
    req: Request<{}, {}, { blocker_id: number; blocked_id: number }>,
    res: Response
  ): Promise<void> => {
    try {

      const parsed = deleteBlockSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid body" });
        return;
      }

      const { blocker_id, blocked_id } = parsed.data;

      const deletedCount = await Block.destroy({
        where: { blocker_id, blocked_id }
      });

      if (deletedCount === 0) {
        res.status(404).json({ message: "Block not found" });
        return;
      }
      res.status(200).json({ message: "Block removed successfully" });
    } catch (error) {
      console.error("Error deleting block:", error);
      res.status(500).json({ message: "Server error" });
    }
  });
