import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import type { MessageAttributes, MessageCreationAttributes } from "../types";

export class Message extends Model<MessageAttributes, MessageCreationAttributes> implements MessageAttributes {
  public id!: number;
  public conversation_id!: number;
  public sender_id!: number;
  public content!: string;
  public created_at!: Date;
  public isSeen!: boolean;
}

Message.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    conversation_id: { type: DataTypes.INTEGER, allowNull: false },
    sender_id: { type: DataTypes.INTEGER, allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    isSeen: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { sequelize, tableName: "messages", timestamps: false }
);

