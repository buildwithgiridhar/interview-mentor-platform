import { z } from "zod";

export const startInterviewSchema = z.object({
  topicSlug: z.string().trim().min(1).optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
});

export const sessionIdParamSchema = z.object({
  id: z.string().uuid("Invalid session id"),
});

export const submitAnswerParamSchema = z.object({
  id: z.string().uuid("Invalid session id"),
  turnNumber: z.coerce.number().int().positive(),
});

export const submitAnswerBodySchema = z.object({
  // Capped length: an unbounded answer could be used to run up token costs
  // or paste in something far outside "an interview answer".
  answer: z.string().trim().min(1, "Answer cannot be empty").max(4000, "Answer is too long"),
});

export const listSessionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(["IN_PROGRESS", "COMPLETED", "ABANDONED"]).optional(),
});

export type StartInterviewInput = z.infer<typeof startInterviewSchema>;
export type ListSessionsQuery = z.infer<typeof listSessionsQuerySchema>;
