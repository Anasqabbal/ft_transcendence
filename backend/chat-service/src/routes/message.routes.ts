import { Router, Request, Response } from "express";
import { Message } from "../models";
import { Block } from "../models/Block";
import { Conversation } from "../models/Conversation";
import { CreateMessageBody } from "../types";
import { GetMessagesParams } from "../types";
import { Op } from "sequelize";
import { authR } from "../middleware/midlRoutes";
import { createMessageSchema } from "../schemas/messageSchemas";
import { unreadCountsQuerySchema } from "../schemas/messageSchemas";
import { getMessagesParamsSchema } from "../schemas/messageSchemas";

export const messageRouter = Router();

messageRouter.post("/message",authR , async (req: Request<{}, {}, CreateMessageBody>,
  res: Response
): Promise<void> => {
  try {

    const parsed = createMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ message: "Invalid message data" });
      return;
    }

    const { conversation_id, sender_id, content } = parsed.data;
    const conv = await Conversation.findByPk(conversation_id);
    if (conv) {
      const otherId = conv.user1_id === sender_id ? conv.user2_id : conv.user1_id;
      const blockExists = await Block.findOne({
        where: {
          [Op.or]: [
            { blocker_id: sender_id, blocked_id: otherId },
            { blocker_id: otherId, blocked_id: sender_id },
          ],
        },
      });
      if (blockExists) {
        res.status(403).json({ message: "Cannot send message — blocked" });
        return;
      }
    }

    const message = await Message.create({
      conversation_id,
      sender_id,
      content,
    });

    res.status(201).json(message);
    return;
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
    return;
  }
});

messageRouter.get("/message/unread-counts",authR , async (req: Request, res: Response): Promise<void> => {
  try {

      const parsed = unreadCountsQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid query" });
        return;
      }
      const userId = Number(parsed.data.userId);

    const conversations = await Conversation.findAll({
      where: {
        [Op.or]: [{ user1_id: userId }, { user2_id: userId }],
      },
    });

    const counts: Record<number, number> = {};

    for (const conv of conversations) {
      const otherId = conv.user1_id === userId ? conv.user2_id : conv.user1_id;
      const unreadCount = await Message.count({
        where: {
          conversation_id: conv.id,
          sender_id: otherId,
          isSeen: false,
        },
      });
      if (unreadCount > 0) {
        counts[otherId] = unreadCount;
      }
    }

    res.status(200).json(counts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

messageRouter.get("/message/:conversationId",authR , async (req: Request,
  res: Response
): Promise<void> => {
  try {

      const parsed = getMessagesParamsSchema.safeParse(req.params);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid conversation id" });
        return;
      }

      const conversationId = Number(parsed.data.conversationId);
      const messages = await Message.findAll({
        where: { conversation_id: Number(conversationId) },
        order: [["created_at", "ASC"]],
      });

      res.status(200).json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
}
);
