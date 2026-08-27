import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { validate } from "../middleware/validate";
import { requireAuth, requireRole } from "../middleware/auth";

const router = Router();

const createTopicSchema = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, hyphen-separated"),
  description: z.string().trim().optional(),
});

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const topics = await prisma.topic.findMany({ orderBy: { name: "asc" } });
    res.status(200).json(topics);
  })
);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: createTopicSchema }),
  asyncHandler(async (req, res) => {
    const topic = await prisma.topic.create({ data: req.body });
    res.status(201).json(topic);
  })
);

export default router;
