import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import { User } from "./User";
import type { GameAttributes, GameCreationAttributes } from "../types";

export class Game extends Model<GameAttributes, GameCreationAttributes> implements GameAttributes {
  public game_id!: number;
  public player1_id!: number | null;
  public player2_id!: number | null;
  public player3_id!: number | null;
  public game_type!: string;
  public winner_id!: number | null;
  public current_players!: number;
  public created_at!: Date;

  public player1?: User;
  public player2?: User;
  public player3?: User;
  public winner?: User;
}

Game.init(
  {
    game_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    player1_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: User, key: 'user_id' }
    },
    player2_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: User, key: 'user_id' }
    },
    player3_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: User, key: 'user_id' }
    },
    game_type: { type: DataTypes.STRING, allowNull: false, defaultValue: 'uno' },
    winner_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: User, key: 'user_id' }
    },
    current_players: { type: DataTypes.INTEGER, defaultValue: 1 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  {
    sequelize,
    tableName: "games",
    timestamps: false,
  }
);

Game.belongsTo(User, { foreignKey: 'player1_id', as: 'player1', onDelete: 'SET NULL' });
Game.belongsTo(User, { foreignKey: 'player2_id', as: 'player2', onDelete: 'SET NULL' });
Game.belongsTo(User, { foreignKey: 'player3_id', as: 'player3', onDelete: 'SET NULL' });
Game.belongsTo(User, { foreignKey: 'winner_id', as: 'winner', onDelete: 'SET NULL' });
