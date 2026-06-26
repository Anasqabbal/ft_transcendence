import { Router } from "express";
import type { Request, Response } from "express";
import { Friendship } from "../models/Friendship";
import { User } from "../models/User";
import { Notification } from "../models/Notification";
import { Op } from "sequelize";
import { authR } from "../middleware/midlRoutes";
import { friendsQuerySchema } from "../schemas/friendshipSchemas";
import { friendshipStatusSchema } from "../schemas/friendshipSchemas";
import { addFriendSchema } from "../schemas/friendshipSchemas";
import { removeFriendSchema } from "../schemas/friendshipSchemas";

export const friendRouter = Router();

friendRouter.get("/friendship/friends",authR , async (req: Request, res: Response) => {

    const parsed = friendsQuerySchema.safeParse(req.query);
    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid query" });
    }

    const userId = Number(parsed.data.userId);
    try {
        const friendships = await Friendship.findAll({
            where: { user_id: Number(userId) },
        });

        const friendIds = friendships.map((f: any) => f.friend_id);

        if (friendIds.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        const friends = await User.findAll({
            where: { user_id: friendIds },
            attributes: ['user_id', 'username', 'avatar'],
        });

        res.status(200).json({ success: true, data: friends });
    } catch (err) {
        console.error("[Friendship] Friends list error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

friendRouter.get("/friendship/status",authR , async (req: Request, res: Response) => {

    const parsed = friendshipStatusSchema.safeParse(req.query);
    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid query" });
    }

    const userId = Number(parsed.data.userId);
    const friendId = Number(parsed.data.friendId);
    try {
        const friendship = await Friendship.findOne({
            where: { user_id: Number(userId), friend_id: Number(friendId) },
        });

        res.status(200).json({ success: true, isFriend: !!friendship });
    } catch (err) {
        console.error("[Friendship] Status check error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

friendRouter.post("/friendship/add",authR , async (req: Request, res: Response) => {

    const parsed = addFriendSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid body" });
    }

    const { userId, friendId } = parsed.data;
    try {
        const existing = await Friendship.findOne({
            where: { user_id: userId, friend_id: friendId },
        });

        if (existing) {
            return res.status(409).json({ success: false, message: "Already friends" });
        }

        await Friendship.bulkCreate([
            { user_id: userId, friend_id: friendId },
            { user_id: friendId, friend_id: userId },
        ]);

        res.status(201).json({ success: true, message: "Friend added" });
    } catch (err) {
        console.error("[Friendship] Add error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

friendRouter.delete("/friendship/remove", authR, async (req: Request, res: Response) => {

    const parsed = removeFriendSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid body" });
    }

    const { userId, friendId } = parsed.data;
    try {
        await Friendship.destroy({
            where: { user_id: userId, friend_id: friendId },
        });
        await Friendship.destroy({
            where: { user_id: friendId, friend_id: userId },
        });

        await Notification.destroy({
            where: {
                [Op.or]: [
                    { from_user_id: userId, to_user_id: friendId },
                    { from_user_id: friendId, to_user_id: userId },
                ],
            } as any,
        });

        res.status(200).json({ success: true, message: "Friend removed" });
    } catch (err) {
        console.error("[Friendship] Remove error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});
