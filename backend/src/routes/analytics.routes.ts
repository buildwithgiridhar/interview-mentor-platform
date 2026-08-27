import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { getOverview, getTopicBreakdown, getScoreTrend } from "../controllers/analytics.controller";

const router = Router();

router.use(requireAuth);

router.get("/overview", getOverview);
router.get("/topics", getTopicBreakdown);
router.get("/trend", getScoreTrend);

export default router;
