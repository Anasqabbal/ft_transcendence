import express from "express";
import http from "http";
import cors from "cors";
import { Server} from "socket.io";
import { registerSocketHandlers } from "../socket/connection";
import { Sequelize , DataTypes, Model , Optional } from "sequelize";

import registerAuthHandlers from "../socket/authhandlers";
import { connectRabbitMQ } from "../config/rabbitmq";
import { logger } from "../utils/logger";
import { setupGameInviteConsumer } from "../config/gameInviteConsumer";

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "data/uno-game.db",
  logging: false,
});

export async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    logger.info("UNO Game Database connected and synced");
  } catch (e: any) {
    logger.error("UNO Game DB init failed", { error: e.message });
    process.exit(1);
  }
}

export interface GameAttributes {
  game_id: number;
  player1_id: number;
  player2_id: number | null;
  player3_id: number | null;
  player4_id: number | null;
  game_type: string;
  winner_id: number | null;
  current_players: number;
  created_at: Date | null;
}

export interface GameCreationAttributes
  extends Optional<GameAttributes, "game_id" | "player2_id" | "player3_id" | "player4_id" | "winner_id"> {}

  export class Game extends Model<GameAttributes, GameCreationAttributes> implements GameAttributes {
    declare game_id: number;
    declare player1_id: number;
    declare player2_id: number | null;
    declare player3_id: number | null;
    declare player4_id: number | null;
    declare game_type: string;
    declare winner_id: number | null;
    declare current_players: number;
    declare created_at: Date | null;
  }

  Game.init(
    {
      game_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      player1_id: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      player2_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      player3_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      player4_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      game_type: { type: DataTypes.STRING, allowNull: false, defaultValue: 'uno' },
      winner_id: {
        type: DataTypes.INTEGER,
        allowNull: true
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

  async function start() {
    await initializeDatabase();

    const app = express();
    app.use(cors({
        origin: process.env.URL,
        methods: ["GET", "POST"],
        credentials: true,
      }));

    const server = http.createServer(app);

    const io = new Server(server, {
      path: "/unosocket",
      cors: {
        origin: process.env.URL,
        methods: ["GET", "POST"],
        credentials: true,
      },
    });


    registerAuthHandlers(io)    
    registerSocketHandlers(io);
    try {
      await connectRabbitMQ();
      await setupGameInviteConsumer(io);
      logger.info("UNO game service started", { port: 3001 });
      logger.info("RabbitMQ connected");
    } catch (error: any) {
      logger.error("RabbitMQ could not connect, publishing unavailable", { error: error.message });
      return;
    }
    server.listen(3001, () => {
      logger.info("UNO server listening", { port: 3001 });
    });

  }

start();