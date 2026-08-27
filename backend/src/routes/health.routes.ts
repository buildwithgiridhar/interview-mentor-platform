import { Router } from "express";
import { prisma } from "../config/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  // A basic health check that's actually useful: confirms the DB connection
  // is alive too, not just that the Node process is running.
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ok", db: "connected" });
  } catch (err) {
    console.error("[health check] DB connection failed:", err);
    res.status(503).json({ status: "degraded", db: "disconnected" });
  }
});

export default router;
