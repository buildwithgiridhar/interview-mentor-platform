import { Router } from "express";
import { validate } from "../middleware/validate";
import { optionalAuth, requireAuth, requireRole } from "../middleware/auth";
import {
  listProblemsQuerySchema,
  problemIdParamSchema,
  createProblemSchema,
} from "../controllers/problems.schemas";
import { listProblems, getProblem, createProblem } from "../controllers/problems.controller";

const router = Router();

// Public, but optionalAuth lets an authenticated admin also see drafts.
router.get("/", optionalAuth, validate({ query: listProblemsQuerySchema }), listProblems);
router.get("/:id", optionalAuth, validate({ params: problemIdParamSchema }), getProblem);

router.post(
  "/",
  requireAuth,
  requireRole("ADMIN"),
  validate({ body: createProblemSchema }),
  createProblem
);

export default router;
