import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { ApiError } from "../utils/apiError";
import { CreateProblemInput, ListProblemsQuery } from "../controllers/problems.schemas";

export async function listProblems(query: ListProblemsQuery, isAdmin: boolean) {
  const where: Prisma.ProblemWhereInput = {
    // Regular users only ever see published problems; admins can see drafts too
    // (e.g. while building out the problem bank).
    ...(isAdmin ? {} : { isPublished: true }),
    ...(query.difficulty && { difficulty: query.difficulty }),
    ...(query.topic && { topics: { some: { slug: query.topic } } }),
  };

  const [items, total] = await Promise.all([
    prisma.problem.findMany({
      where,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      orderBy: { createdAt: "desc" },
      include: { topics: { select: { name: true, slug: true } } },
    }),
    prisma.problem.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getProblemById(id: string, isAdmin: boolean) {
  const problem = await prisma.problem.findUnique({
    where: { id },
    include: {
      topics: { select: { name: true, slug: true } },
      // Hidden test cases are never sent to non-admins — only samples are,
      // and only their input/output, never internal metadata.
      testCases: isAdmin
        ? true
        : { where: { isSample: true }, select: { id: true, input: true, expectedOutput: true } },
    },
  });

  if (!problem) {
    throw ApiError.notFound("Problem not found");
  }
  if (!problem.isPublished && !isAdmin) {
    // Treat an unpublished problem as not-found for regular users rather than
    // 403 — this avoids revealing that a draft problem exists at all.
    throw ApiError.notFound("Problem not found");
  }

  return problem;
}

export async function createProblem(input: CreateProblemInput) {
  // Verify all referenced topics exist up front so we fail with one clear
  // error instead of a partial write or a cryptic FK violation.
  if (input.topicSlugs.length > 0) {
    const found = await prisma.topic.findMany({
      where: { slug: { in: input.topicSlugs } },
      select: { slug: true },
    });
    const foundSlugs = new Set(found.map((t) => t.slug));
    const missing = input.topicSlugs.filter((slug) => !foundSlugs.has(slug));
    if (missing.length > 0) {
      throw ApiError.badRequest(`Unknown topic slug(s): ${missing.join(", ")}`);
    }
  }

  return prisma.problem.create({
    data: {
      title: input.title,
      slug: input.slug,
      description: input.description,
      difficulty: input.difficulty,
      timeLimitMs: input.timeLimitMs,
      memoryLimitKb: input.memoryLimitKb,
      isPublished: input.isPublished,
      topics: { connect: input.topicSlugs.map((slug) => ({ slug })) },
      testCases: { create: input.testCases },
    },
    include: { topics: true, testCases: true },
  });
}
