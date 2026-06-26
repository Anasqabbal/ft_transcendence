import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import type { ConversationAttributes, ConversationCreationAttributes } from "../types";

export class Conversation extends Model<ConversationAttributes, ConversationCreationAttributes> implements ConversationAttributes {
  public id!: number;
  public user1_id!: number;
  public user2_id!: number;
  public created_at!: Date;
}

Conversation.init(
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user1_id: { type: DataTypes.INTEGER, allowNull: false },
    user2_id: { type: DataTypes.INTEGER, allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { 
    sequelize,
    tableName: "conversations",
    timestamps: false,

    indexes: [
      {
        unique: true,
        fields: ["user1_id", "user2_id"],
      },
    ], 
  }
);
