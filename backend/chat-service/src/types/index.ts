import type { Optional } from "sequelize";
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from "express";

export interface UserAttributes {
  user_id: number;
  username: string;
  avatar?: string;
}

export interface UserCreationAttributes
  extends Optional<UserAttributes, "user_id" | "avatar"> { }

export interface UserPayload extends JwtPayload {
  user_id: number;
  username: string;
}

export interface AuthRequest extends Request {
  user?: UserPayload | string;
}

export interface ConversationAttributes {
  id: number;
  user1_id: number;
  user2_id: number;
  created_at: Date;
}

export interface ConversationCreationAttributes
  extends Optional<ConversationAttributes, "id" | "created_at"> { }

export interface MessageAttributes {
  id: number;
  conversation_id: number;
  sender_id: number;
  content: string;
  created_at: Date;
  isSeen: boolean;
}

export interface MessageCreationAttributes
  extends Optional<MessageAttributes, "id" | "created_at" | "isSeen"> { }

export interface CreateConversationBody {
  user1_id: number;
  user2_id: number;
}

export interface CreateMessageBody {
  conversation_id: number;
  sender_id: number;
  content: string;
}

export interface GetMessagesParams {
  conversationId: string;
}

export interface BlockAttributes {
  id: number;
  blocker_id: number;
  blocked_id: number;
}

export interface BlockCreationAttributes
  extends Omit<BlockAttributes, "id"> { }
