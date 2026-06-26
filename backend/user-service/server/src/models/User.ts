import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import type { UserAttributes, UserCreationAttributes } from "../types";

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public user_id!: number;
  public username!: string;
  public email!: string;
  public password!: string;
  public intra_auth!: boolean;

  public loses!: number;
  public wins!: number;
  public level!: number;
  public points!: number;
  public rank!: number;

  public l_loses!: number;
  public l_wins!: number;
  public l_level!: number;
  public l_points!: number;
  public t_rank!: number;

  public t_loses!: number;
  public t_wins!: number;
  public t_level!: number;
  public t_points!: number;
  public l_rank!: number;

  public img!: string;
  public banner!: string;
}

User.init(
  {
    user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.TEXT, allowNull: false, unique: true },
    email: { type: DataTypes.TEXT, allowNull: false, unique: true },
    password: { type: DataTypes.TEXT, allowNull: false },
    intra_auth: { type: DataTypes.BOOLEAN, defaultValue: false },
    loses: { type: DataTypes.INTEGER, defaultValue: 0 },
    wins: { type: DataTypes.INTEGER, defaultValue: 0 },
    level: { type: DataTypes.INTEGER, defaultValue: 0 },
    points: { type: DataTypes.INTEGER, defaultValue: 0 },
    rank: { type: DataTypes.INTEGER, defaultValue: 0 },
    l_loses: { type: DataTypes.INTEGER, defaultValue: 0 },
    l_wins: { type: DataTypes.INTEGER, defaultValue: 0 },
    l_level: { type: DataTypes.INTEGER, defaultValue: 0 },
    l_points: { type: DataTypes.INTEGER, defaultValue: 0 },
    l_rank: { type: DataTypes.INTEGER, defaultValue: 0 },
    t_loses: { type: DataTypes.INTEGER, defaultValue: 0 },
    t_wins: { type: DataTypes.INTEGER, defaultValue: 0 },
    t_level: { type: DataTypes.INTEGER, defaultValue: 0 },
    t_points: { type: DataTypes.INTEGER, defaultValue: 0 },
    t_rank: { type: DataTypes.INTEGER, defaultValue: 0 },
    img: { type: DataTypes.TEXT, defaultValue: "/assets/logo.png" },
    banner: { type: DataTypes.TEXT, defaultValue: "/assets/banner.gif" },
  },
  {
    sequelize,
    tableName: "users",
    timestamps: false,
  }
);