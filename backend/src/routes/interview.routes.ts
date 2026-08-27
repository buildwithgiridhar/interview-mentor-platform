import { Router } from "express";
import { validate } from "../middleware/validate";
import { requireAuth } from "../middleware/auth";
import {
  startInterviewSchema,
  sessionIdParamSchema,
  submitAnswerParamSchema,
  submitAnswerBodySchema,
  listSessionsQuerySchema,
} from "../controllers/interview.schemas";
import {
  startInterview,
  getInterview,
  submitAnswer,
  listInterviews,
} from "../controllers/interview.controller";

const router = Router();

// Every route here is per-user data — no public/optional-auth variant.
router.use(requireAuth);

router.get("/", validate({ query: listSessionsQuerySchema }), listInterviews);
router.post("/", validate({ body: startInterviewSchema }), startInterview);
router.get("/:id", validate({ params: sessionIdParamSchema }), getInterview);
router.post(
  "/:id/turns/:turnNumber/answer",
  validate({ params: submitAnswerParamSchema, body: submitAnswerBodySchema }),
  submitAnswer
);

export default router;
