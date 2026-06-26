import "dotenv/config";
import express from "express";
import path from "path";
import { createApp } from "./src/config/app";
import { initializeDatabase } from "./src/config/database";
import { connectRabbitMQ } from "./src/config/rabbitmq";
import { setupGameConsumer } from "./src/consumers/gameConsumer";
import { authRouter } from "./src/routes/auth.routes";
import { userRouter } from "./src/routes/user.routes";
import { uploadRouter } from "./src/routes/upload.routes";
import { matchRouter } from "./src/routes/match.routes";
import { leaderRouter } from "./src/routes/leader.routes";
import { profileRouter } from "./src/routes/profile.routes";
import { settingsRouter } from "./src/routes/settings.routes";
import { errorHandler } from "./src/middleware/errorHandler";
import "./src/models/User";
import "./src/models/Game";
import { logger } from "./src/utils/logger";

async function start() {
  try {
    await initializeDatabase();

    const app = createApp();

    console.log("Database connected successfully.");

    app.use("/uploads", express.static("/app/uploads"));

    app.use(authRouter);
    app.use(userRouter);
    app.use(uploadRouter);
    app.use(matchRouter);
    app.use(leaderRouter);
    app.use(profileRouter);
    app.use(settingsRouter);

    app.use(errorHandler);

    const port = process.env.PORT || 4002;
    app.listen(port, () => console.log(`Listening at port ${port}`));

    connectRabbitMQ()
      .then(() => setupGameConsumer())
      .then(() => {
        logger.info("User service started", { port });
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
