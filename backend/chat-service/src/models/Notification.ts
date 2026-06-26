import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export interface NotificationAttributes {
    id?: number;
    type: 'friend_request' | 'game_invite';
    from_user_id: number;
    to_user_id: number;
    status: 'pending' | 'accepted' | 'declined';
    createdAt?: Date;
}

export class Notification extends Model<NotificationAttributes> implements NotificationAttributes {
    public id!: number;
    public type!: 'friend_request' | 'game_invite';
    public from_user_id!: number;
    public to_user_id!: number;
    public status!: 'pending' | 'accepted' | 'declined';
    public readonly createdAt!: Date;
}

Notification.init(
    {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        type: { type: DataTypes.STRING, allowNull: false },
        from_user_id: { type: DataTypes.INTEGER, allowNull: false },
        to_user_id: { type: DataTypes.INTEGER, allowNull: false },
        status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending' },
    },
    {
        sequelize,
        tableName: "notifications",
        timestamps: true,
        updatedAt: false,
        indexes: [
            { fields: ["to_user_id", "status"] },
            { unique: true, fields: ["type", "from_user_id", "to_user_id", "status"] },
        ],
    }
);
