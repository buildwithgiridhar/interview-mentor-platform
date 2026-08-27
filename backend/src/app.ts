import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import healthRoutes from "./routes/health.routes";
import authRoutes from "./routes/auth.routes";
import problemsRoutes from "./routes/problems.routes";
import topicsRoutes from "./routes/topics.routes";
import interviewRoutes from "./routes/interview.routes";
import analyticsRoutes from "./routes/analytics.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    })
  );
  // Cap request body size — without this, a malicious or buggy client could
  // send a multi-GB JSON body and exhaust memory before validation even runs.
  app.use(express.json({ limit: "1mb" }));

  app.use("/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/problems", problemsRoutes);
  app.use("/api/topics", topicsRoutes);
  app.use("/api/interviews", interviewRoutes);
  app.use("/api/analytics", analyticsRoutes);

  // Order matters: notFoundHandler catches unmatched routes, errorHandler
  // catches everything thrown/passed to next() above it. Both must be last.
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
