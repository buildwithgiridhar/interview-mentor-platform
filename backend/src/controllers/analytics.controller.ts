import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as analyticsService from "../services/analytics.service";

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const overview = await analyticsService.getOverview(req.user!.userId);
  res.status(200).json(overview);
});

export const getTopicBreakdown = asyncHandler(async (req: Request, res: Response) => {
  const breakdown = await analyticsService.getTopicBreakdown(req.user!.userId);
  res.status(200).json(breakdown);
});

export const getScoreTrend = asyncHandler(async (req: Request, res: Response) => {
  const trend = await analyticsService.getScoreTrend(req.user!.userId);
  res.status(200).json(trend);
});
