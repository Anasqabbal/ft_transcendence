import { Router } from "express";
import type { Request, Response } from "express";
import { Notification } from "../models/Notification";
import { User } from "../models/User";
import { Friendship } from "../models/Friendship";
import { Op } from "sequelize";
import { authR } from "../middleware/midlRoutes";
import { pendingNotificationsSchema } from "../schemas/notificationSchemas";
import { notificationIdParamsSchema } from "../schemas/notificationSchemas";
import { checkRequestSchema } from "../schemas/notificationSchemas";

export const notificationRouter = Router();

notificationRouter.get("/notifications/pending", authR, async (req: Request, res: Response) => {

    const parsed = pendingNotificationsSchema.safeParse(req.query);

    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid query" });
    }

    const userId = Number(parsed.data.userId);

    try {
        const notifications = await Notification.findAll({
            where: { to_user_id: Number(userId), status: "pending" },
            order: [["createdAt", "DESC"]],
        });

        const fromUserIds = [...new Set(notifications.map((n) => n.from_user_id))];
        const users = fromUserIds.length > 0
            ? await User.findAll({
                where: { user_id: fromUserIds },
                attributes: ["user_id", "username"],
            })
            : [];

        const userMap = new Map(users.map((u: any) => [u.user_id, u.username]));

        const data = notifications.map((n) => ({
            id: n.id,
            type: n.type,
            from: n.from_user_id,
            to: n.to_user_id,
            fromUsername: userMap.get(n.from_user_id) || `Player #${n.from_user_id}`,
            createdAt: n.createdAt,
        }));

        res.status(200).json({ success: true, data });
    } catch (err) {
        console.error("[Notification] Fetch pending error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

notificationRouter.put("/notifications/:id/accept", authR, async (req: Request, res: Response) => {

    const parsed = notificationIdParamsSchema.safeParse(req.params);
    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid notification id" });
    }
    const id = Number(parsed.data.id);

    try {
        const notification = await Notification.findByPk(Number(id));
        if (!notification) {
            return res.status(404).json({ success: false, message: "Notification not found" });
        }
        if (notification.status !== "pending") {
            return res.status(400).json({ success: false, message: "Notification already processed" });
        }

        await Notification.destroy({
            where: {
                id: { [Op.ne]: notification.id },
                type: notification.type,
                from_user_id: notification.from_user_id,
                to_user_id: notification.to_user_id,
            } as any,
        });

        notification.status = "accepted";
        await notification.save();

        if (notification.type === "friend_request") {
            const existing = await Friendship.findOne({
                where: { user_id: notification.to_user_id, friend_id: notification.from_user_id },
            });
            if (!existing) {
                await Friendship.bulkCreate([
                    { user_id: notification.to_user_id, friend_id: notification.from_user_id },
                    { user_id: notification.from_user_id, friend_id: notification.to_user_id },
                ]);
            }
        }

        res.status(200).json({ success: true, message: "Notification accepted" });
    } catch (err) {
        console.error("[Notification] Accept error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

notificationRouter.put("/notifications/:id/decline", authR, async (req: Request, res: Response) => {

    const parsed = notificationIdParamsSchema.safeParse(req.params);
    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid notification id" });
    }

    const id = Number(parsed.data.id);

    try {
        const notification = await Notification.findByPk(Number(id));
        if (!notification) {
            return res.status(404).json({ success: false, message: "Notification not found" });
        }
        if (notification.status !== "pending") {
            return res.status(400).json({ success: false, message: "Notification already processed" });
        }

        await Notification.destroy({
            where: {
                id: { [Op.ne]: notification.id },
                type: notification.type,
                from_user_id: notification.from_user_id,
                to_user_id: notification.to_user_id,
            } as any,
        });

        notification.status = "declined";
        await notification.save();

        res.status(200).json({ success: true, message: "Notification declined" });
    } catch (err) {
        console.error("[Notification] Decline error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});

notificationRouter.get("/notifications/check-request", authR, async (req: Request, res: Response) => {

    const parsed = checkRequestSchema.safeParse(req.query);
    if (!parsed.success) {
        return res.status(400).json({ success: false, message: "Invalid query" });
    }

    const fromUserId = Number(parsed.data.fromUserId);
    const toUserId = Number(parsed.data.toUserId);

    try {
        const notification = await Notification.findOne({
            where: {
                type: "friend_request",
                from_user_id: Number(fromUserId),
                to_user_id: Number(toUserId),
                status: "pending",
            },
        } as any);

        res.status(200).json({ success: true, hasPendingRequest: !!notification });
    } catch (err) {
        console.error("[Notification] Check request error:", err);
        res.status(500).json({ success: false, message: "Database error" });
    }
});
