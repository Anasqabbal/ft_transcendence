import { Router, Request, Response } from "express";
import { Conversation } from "../models";
import { CreateConversationBody } from "../types";
import { authR } from "../middleware/midlRoutes";
import { createConversationSchema } from "../schemas/conversationSchemas";

export const conversationRouter = Router();

conversationRouter.post("/conversation",authR ,async (req: Request<{}, {}, CreateConversationBody>,
    res: Response
  ): Promise<void> => {
    try {

      const parsed = createConversationSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ message: "Invalid body" });
        return;
      }

      const { user1_id, user2_id } = parsed.data;

      const minId = Math.min(user1_id, user2_id);
      const maxId = Math.max(user1_id, user2_id);

      const [conversation, created] = await Conversation.findOrCreate({
        where: {
          user1_id: minId,
          user2_id: maxId,
        },
        defaults: {
          user1_id: minId,
          user2_id: maxId,
        },
      });

      res.status(created ? 201 : 200).json(conversation);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

