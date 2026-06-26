import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export interface FriendshipAttributes {
    id?: number;
    user_id: number;
    friend_id: number;
}

export class Friendship extends Model<FriendshipAttributes> implements FriendshipAttributes {
    public id!: number;
    public user_id!: number;
    public friend_id!: number;
}

Friendship.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        user_id: { type: DataTypes.INTEGER, allowNull: false },
        friend_id: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
        sequelize,
        tableName: "friendships",
        timestamps: false,
        indexes: [
            { unique: true, fields: ["user_id", "friend_id"] },
        ],
    }
);
