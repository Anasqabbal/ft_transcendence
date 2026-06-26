import express from "express";
import http from "http";
import cors from "cors";
import { Server, Socket } from "socket.io";
import { initializeDatabase } from "./config/database";
import { userRouter } from "./routes/user.routes";
import { conversationRouter } from "./routes/conversation.routes";
import { messageRouter } from "./routes/message.routes";
import { blockRouter } from "./routes/block.routes";
import { friendRouter } from "./routes/friend.routes";
import { notificationRouter } from "./routes/notification.routes";
import { Notification } from "./models/Notification";
import { Message } from "./models/Message";
import { Conversation } from "./models/Conversation";
import { Block } from "./models/Block";
import { Op } from "sequelize";
import midl from "./middleware/midl";
import { connectRabbitMQ } from "./config/rabbitmq";
import { setupUserConsumer } from "./Rabbitmq/consumers/chatConsumer";
import { publishGameInviteAccepted } from "./Rabbitmq/publishers/gamePublisher";
import { logger } from "./utils/logger";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import cookieParser from "cookie-parser";

interface TypeData {
  room: string,
  conversation_id: number,
  sender_id: number,
  other_user_id: number,
  checker: boolean,
}

interface TypeDataSeen {
  conversation_id: number,
  other_user_id: number
}

interface TypeInviteGame {
  from: number,
  to: number
}

async function start() {
  try {
    await initializeDatabase();

    logger.info("Database connected successfully");
    const app = express();
    app.use(requestLogger);
    app.use(cors());
    app.use(express.json({ limit: "10mb" }));
    const server = http.createServer(app);

    const io = new Server(server, {
      path: "/chat-socket",
      cors: {
        origin: "https://localhost:8443",
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    app.use(express.json());
    app.use(cookieParser());

    app.use(userRouter);
    app.use(conversationRouter);
    app.use(messageRouter);
    app.use(blockRouter);
    app.use(friendRouter);
    app.use(notificationRouter);

    app.use(errorHandler);

    midl(io);

    io.on("connection", (socket: Socket) => {
      logger.info("Socket connected", {
        socketId: socket.id,
        userId: socket.data.user.user_id,
        username: socket.data.user.username,
      });

      socket.join(`user_${socket.data.user.user_id}`);

      socket.on("get_user", () => {
        socket.emit("current_user", socket.data.user);
      });

      socket.on("join_room", (room: string) => {
        socket.join(room);
      });

      socket.on("send_message", async (data) => {
        try {
          if (!data?.conversation_id || !data?.sender_id || !data?.content) {
            return;
          }

          const { Conversation: Conv } = require("./models/Conversation");
          const conv = await Conv.findByPk(data.conversation_id);
          if (conv) {
            const otherId = conv.user1_id === data.sender_id ? conv.user2_id : conv.user1_id;
            const blockExists = await Block.findOne({
              where: {
                [Op.or]: [
                  { blocker_id: data.sender_id, blocked_id: otherId },
                  { blocker_id: otherId, blocked_id: data.sender_id },
                ],
              },
            });
            if (blockExists) {
              return;
            }
          }

          const message = await Message.create({
            conversation_id: data.conversation_id,
            sender_id: data.sender_id,
            content: data.content,
          });

          io.to(data.room).emit("receive_message", message);
        } catch (error: any) {
          logger.error("Error saving message", { error: error.message });
        }
      });

      socket.on("typing", (data: TypeData) => {
        socket.to(data.room).emit("typing", data);
      });

      socket.on("message_seen", async (data: TypeDataSeen) => {
        try {
          await Message.update({ isSeen: true }, {
            where: {
              conversation_id: data.conversation_id,
              sender_id: data.other_user_id,
              isSeen: false
            }
          });
          socket.to(`conversation_${data.conversation_id}`).emit("messages_seen", data);
        } catch (error) {
          console.error("message_seen Error:", error);
        }
      });

      socket.on("game_invite", async (data: TypeInviteGame) => {
        try {
          const blockExists = await Block.findOne({
            where: {
              [Op.or]: [
                { blocker_id: data.from, blocked_id: data.to },
                { blocker_id: data.to, blocked_id: data.from },
              ],
            },
          });
          if (blockExists) {
            return;
          }
        } catch (err) {
          console.error("Block check failed for game_invite:", err);
        }

        try {
          const notif = await Notification.create({
            type: 'game_invite',
            from_user_id: data.from,
            to_user_id: data.to,
            status: 'pending',
          });

          io.to(`user_${data.to}`).emit("receive_game_invite", {
            from: data.from,
            fromUsername: socket.data.user.username,
            notifId: notif.id,
          });
        } catch (err) {
          console.error("Failed to save game invite notification:", err);
        }

        try {
          const minId = Math.min(data.from, data.to);
          const maxId = Math.max(data.from, data.to);
          const [conversation] = await Conversation.findOrCreate({
            where: { user1_id: minId, user2_id: maxId },
            defaults: { user1_id: minId, user2_id: maxId },
          });

          const chatMsg = await Message.create({
            conversation_id: conversation.id,
            sender_id: data.from,
            content: "🎮 Game invite sent!",
          });

          io.to(`conversation_${conversation.id}`).emit("receive_message", chatMsg);
        } catch (err) {
          console.error("Failed to create game invite DM:", err);
        }
      });

      socket.on("friend_request", async (data: { from: number; to: number }) => {
        try {
          const blockExists = await Block.findOne({
            where: {
              [Op.or]: [
                { blocker_id: data.from, blocked_id: data.to },
                { blocker_id: data.to, blocked_id: data.from },
              ],
            },
          });
          if (blockExists) {
            return;
          }
        } catch (err) {
          console.error("Block check failed for friend_request:", err);
        }

        try {
          const { Friendship } = require("./models/Friendship");
          const alreadyFriends = await Friendship.findOne({
            where: { user_id: data.from, friend_id: data.to },
          });
          if (alreadyFriends) {
            return;
          }

          const existing = await Notification.findOne({
            where: {
              type: 'friend_request',
              from_user_id: data.from,
              to_user_id: data.to,
              status: 'pending',
            },
          } as any);
          if (existing) {
            return;
          }

          const reverseRequest = await Notification.findOne({
            where: {
              type: 'friend_request',
              from_user_id: data.to,
              to_user_id: data.from,
              status: 'pending',
            },
          } as any);
          if (reverseRequest) {
            const existingFriendship = await Friendship.findOne({
              where: { user_id: data.from, friend_id: data.to },
            });
            if (!existingFriendship) {
              await Friendship.bulkCreate([
                { user_id: data.from, friend_id: data.to },
                { user_id: data.to, friend_id: data.from },
              ]);
            }
            await Notification.update({ status: 'accepted' } as any, {
              where: { id: reverseRequest.id },
            });
            io.to(`user_${data.from}`).emit("friend_request_accepted", { from: data.to });
            io.to(`user_${data.to}`).emit("friend_request_accepted", { from: data.from });
            return;
          }

          const notif = await Notification.create({
            type: 'friend_request',
            from_user_id: data.from,
            to_user_id: data.to,
            status: 'pending',
          });

          io.to(`user_${data.to}`).emit("receive_friend_request", {
            from: data.from,
            fromUsername: socket.data.user.username,
            notifId: notif.id,
          });
        } catch (err) {
          console.error("Failed to save friend request notification:", err);
        }
      });

      socket.on("accept_friend_request", async (data: { from: number; notifId?: number }) => {
        const currentUserId = socket.data.user.user_id;
        const fromUserId = data.from;
        try {
          const { Friendship } = require("./models/Friendship");
          const existing = await Friendship.findOne({
            where: { user_id: currentUserId, friend_id: fromUserId },
          });
          if (!existing) {
            await Friendship.bulkCreate([
              { user_id: currentUserId, friend_id: fromUserId },
              { user_id: fromUserId, friend_id: currentUserId },
            ]);
          }
          if (data.notifId) {
            await Notification.update({ status: 'accepted' } as any, { where: { id: data.notifId } });
          } else {
            await Notification.update({ status: 'accepted' } as any, {
              where: { type: 'friend_request', from_user_id: fromUserId, to_user_id: currentUserId, status: 'pending' } as any,
            });
          }
        } catch (err) {
          console.error("Failed to create friendship:", err);
        }
      });

      socket.on("decline_friend_request", async (data: { from: number; notifId?: number }) => {
        const currentUserId = socket.data.user.user_id;
        try {
          if (data.notifId) {
            await Notification.update({ status: 'declined' } as any, { where: { id: data.notifId } });
          } else {
            await Notification.update({ status: 'declined' } as any, {
              where: { type: 'friend_request', from_user_id: data.from, to_user_id: currentUserId, status: 'pending' } as any,
            });
          }
        } catch (err) {
          console.error("Failed to update notification:", err);
        }
      });

      socket.on("block_user", async (data: { blocker_id: number; blocked_id: number }) => {
        io.to(`user_${data.blocked_id}`).emit("user_blocked", {
          blocker_id: data.blocker_id,
          blocked_id: data.blocked_id,
        });
        io.to(`user_${data.blocker_id}`).emit("user_blocked", {
          blocker_id: data.blocker_id,
          blocked_id: data.blocked_id,
        });
      });

      socket.on("unblock_user", async (data: { blocker_id: number; blocked_id: number }) => {
        io.to(`user_${data.blocker_id}`).emit("user_unblocked", {
          blocker_id: data.blocker_id,
          blocked_id: data.blocked_id,
        });
        io.to(`user_${data.blocked_id}`).emit("user_unblocked", {
          blocker_id: data.blocker_id,
          blocked_id: data.blocked_id,
        });
      });

      socket.on("friendship_removed", async (data: { userId: number; friendId: number }) => {
        io.to(`user_${data.friendId}`).emit("friendship_removed", {
          userId: data.userId,
          friendId: data.friendId,
        });
      });

      socket.on("accept_game_invite", async (data) => {
        const { from, to } = data;

        io.to(`user_${from}`).emit("game_invite_accepted", {
          opponent: to
        });

        io.to(`user_${to}`).emit("game_starting", {
          opponent: from
        });

        await publishGameInviteAccepted(from, to);
      });

      socket.on("disconnect", () => {
        logger.info("Socket disconnected", { socketId: socket.id });
      });
    });

    server.listen(3002, () => {
      logger.info("Chat server listening", { port: 3002 });
    });

    connectRabbitMQ()
      .then(() => setupUserConsumer())
      .then(() => {
        logger.info("Chat service started", { port: 3002 });
        logger.info("RabbitMQ & consumer ready");
      })
      .catch((err) => {
        logger.error("RabbitMQ failed (server still running)", { error: err.message });
      });

  } catch (e: any) {
    logger.error("Server startup failed", { error: e.message });
    process.exit(1);
  }
}

start();
