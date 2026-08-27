import { z } from "zod";

export const listProblemsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  // Cap page size so a client can't request 100000 rows in one call.
  limit: z.coerce.number().int().min(1).max(100).default(20),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  topic: z.string().trim().min(1).optional(), // topic slug
});

export const problemIdParamSchema = z.object({
  id: z.string().uuid("Invalid problem id"),
});

export const createProblemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase, hyphen-separated"),
  description: z.string().trim().min(1),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  timeLimitMs: z.coerce.number().int().positive().max(60000).default(2000),
  memoryLimitKb: z.coerce.number().int().positive().max(1024000).default(256000),
  isPublished: z.boolean().default(false),
  topicSlugs: z.array(z.string().trim().min(1)).default([]),
  testCases: z
    .array(
      z.object({
        input: z.string(),
        expectedOutput: z.string(),
        isSample: z.boolean().default(false),
      })
    )
    .min(1, "At least one test case is required"),
});

export type ListProblemsQuery = z.infer<typeof listProblemsQuerySchema>;
export type CreateProblemInput = z.infer<typeof createProblemSchema>;
