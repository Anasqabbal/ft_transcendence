import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    logger.info("HTTP Request", {
      method: req.method,
      path: req.originalUrl,
      status_code: res.statusCode,
      response_time_ms: duration,
      ip: req.ip || req.socket.remoteAddress,
    });
  });

  next();
}
