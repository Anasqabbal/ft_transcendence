import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import type { UserAttributes, UserCreationAttributes } from "../types";

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public user_id!: number;
  public username!: string;
  public avatar!: string;
}

User.init(
  {
    user_id: { type: DataTypes.INTEGER, primaryKey: true },
    username: { type: DataTypes.TEXT, allowNull: false, unique: true },
    avatar: { type: DataTypes.TEXT, defaultValue: "/assets/logo.png" },
  },
  {
    sequelize,
    tableName: "users",
    timestamps: false,
  }
);