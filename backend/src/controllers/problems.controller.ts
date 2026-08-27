import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import * as problemsService from "../services/problems.service";
import { ListProblemsQuery, CreateProblemInput } from "./problems.schemas";

export const listProblems = asyncHandler(async (req: Request, res: Response) => {
  const isAdmin = req.user?.role === "ADMIN";
  const result = await problemsService.listProblems(req.query as unknown as ListProblemsQuery, isAdmin);
  res.status(200).json(result);
});

export const getProblem = asyncHandler(async (req: Request, res: Response) => {
  const isAdmin = req.user?.role === "ADMIN";
  const problem = await problemsService.getProblemById(req.params.id, isAdmin);
  res.status(200).json(problem);
});

export const createProblem = asyncHandler(async (req: Request, res: Response) => {
  const problem = await problemsService.createProblem(req.body as CreateProblemInput);
  res.status(201).json(problem);
});
