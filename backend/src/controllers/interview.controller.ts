import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as interviewService from "../services/interview.service";
import { StartInterviewInput, ListSessionsQuery } from "./interview.schemas";
import { ApiError } from "../utils/apiError";

export const startInterview = asyncHandler(async (req: Request, res: Response) => {
  // requireAuth guarantees req.user is set for this route.
  const userId = req.user!.userId;
  const body = req.body as StartInterviewInput;

  const session = await interviewService.startInterviewSession({
    userId,
    topicSlug: body.topicSlug,
    difficulty: body.difficulty,
  });

  res.status(201).json(session);
});

export const listInterviews = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const result = await interviewService.listInterviewSessions(
    userId,
    req.query as unknown as ListSessionsQuery
  );
  res.status(200).json(result);
});

export const getInterview = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const session = await interviewService.getInterviewSession(userId, req.params.id);
  res.status(200).json(session);
});

export const submitAnswer = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const turnNumber = Number(req.params.turnNumber);
  if (!Number.isInteger(turnNumber) || turnNumber < 1) {
    throw ApiError.badRequest("Invalid turn number");
  }

  const session = await interviewService.submitAnswer({
    userId,
    sessionId: req.params.id,
    turnNumber,
    answer: (req.body as { answer: string }).answer,
  });

  res.status(200).json(session);
});
