import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { requestLogger } from "../middleware/requestLogger";

export function createApp() {
  const app = express();

  app.use(requestLogger);

  app.use(cors({
    origin: process.env.FRONTEND_URL!,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  }));

  app.use(cookieParser());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  return app;
}