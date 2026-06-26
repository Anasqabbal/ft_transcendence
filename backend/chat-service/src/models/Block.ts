import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";
import type { BlockAttributes, BlockCreationAttributes } from "../types";

export class Block
  extends Model<BlockAttributes, BlockCreationAttributes>
  implements BlockAttributes
{
  public id!: number;
  public blocker_id!: number;
  public blocked_id!: number;
}

Block.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    blocker_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    blocked_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: "blocks",
    timestamps: false,

    indexes: [
        {
          unique: true,
          fields: ["blocker_id", "blocked_id"],
        },
      ],
  }
);