import { User } from "./User";
import { Conversation } from "./Conversation";
import { Message } from "./Message";
import { Block } from "./Block";
import { Friendship } from "./Friendship";
import { Notification } from "./Notification";

User.hasMany(Conversation, { foreignKey: "user1_id", as: "conversationsStarted" });
User.hasMany(Conversation, { foreignKey: "user2_id", as: "conversationsReceived" });
Conversation.belongsTo(User, { foreignKey: "user1_id", as: "user1" });
Conversation.belongsTo(User, { foreignKey: "user2_id", as: "user2" });

Conversation.hasMany(Message, { foreignKey: "conversation_id", as: "messages", onDelete: "CASCADE" });
Message.belongsTo(Conversation, { foreignKey: "conversation_id", as: "conversation" });

User.hasMany(Message, { foreignKey: "sender_id", as: "sentMessages" });
Message.belongsTo(User, { foreignKey: "sender_id", as: "sender" });

Block.belongsTo(User, { foreignKey: "blocker_id", as: "blocker" });
Block.belongsTo(User, { foreignKey: "blocked_id", as: "blocked" });

User.hasMany(Notification, { foreignKey: "from_user_id", as: "sentNotifications" });
User.hasMany(Notification, { foreignKey: "to_user_id", as: "receivedNotifications" });
Notification.belongsTo(User, { foreignKey: "from_user_id", as: "fromUser" });
Notification.belongsTo(User, { foreignKey: "to_user_id", as: "toUser" });

User.hasMany(Friendship, { foreignKey: "user_id", as: "friendshipsStarted" });
User.hasMany(Friendship, { foreignKey: "friend_id", as: "friendshipsReceived" });
Friendship.belongsTo(User, { foreignKey: "user_id", as: "user" });
Friendship.belongsTo(User, { foreignKey: "friend_id", as: "friend" });

export { User, Conversation, Message, Block, Friendship, Notification };