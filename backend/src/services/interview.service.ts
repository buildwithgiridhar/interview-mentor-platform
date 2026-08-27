import { prisma } from "../config/prisma";
import { ApiError } from "../utils/apiError";
import { generateStructured } from "./ai/gemini.client";
import {
  buildOpeningQuestionPrompt,
  openingQuestionResponseSchema,
  openingQuestionZodSchema,
  buildEvaluationPrompt,
  evaluationResponseSchema,
  evaluationZodSchema,
} from "./ai/interviewPrompts";
import { ListSessionsQuery } from "../controllers/interview.schemas";

// Hard cap on turns per session — without this, a well-answered session could
// keep generating follow-ups indefinitely, burning API quota and the user's time.
const MAX_TURNS = 4;

export async function startInterviewSession(params: {
  userId: string;
  topicSlug?: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
}) {
  let topic = null;
  if (params.topicSlug) {
    topic = await prisma.topic.findUnique({ where: { slug: params.topicSlug } });
    if (!topic) {
      throw ApiError.badRequest(`Unknown topic slug: ${params.topicSlug}`);
    }
  }

  const { systemInstruction, prompt } = buildOpeningQuestionPrompt({
    topicName: topic?.name ?? "general software engineering",
    difficulty: params.difficulty,
  });

  const { question } = await generateStructured({
    systemInstruction,
    prompt,
    responseSchema: openingQuestionResponseSchema,
    zodSchema: openingQuestionZodSchema,
  });

  const session = await prisma.interviewSession.create({
    data: {
      userId: params.userId,
      topicId: topic?.id,
      difficulty: params.difficulty,
      turns: { create: { turnNumber: 1, question } },
    },
    include: { turns: true, topic: true },
  });

  return session;
}

// New: paginated list of the current user's past + in-progress sessions,
// for the dashboard. Ordered newest-first, with a lightweight summary
// (no full turn text) since the list view doesn't need it.
export async function listInterviewSessions(userId: string, query: ListSessionsQuery) {
  const where = { userId, ...(query.status && { status: query.status }) };

  const [items, total] = await Promise.all([
    prisma.interviewSession.findMany({
      where,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      orderBy: { createdAt: "desc" },
      include: {
        topic: { select: { name: true, slug: true } },
        turns: { select: { score: true } },
      },
    }),
    prisma.interviewSession.count({ where }),
  ]);

  const summarized = items.map((session) => {
    const scores = session.turns.map((t) => t.score).filter((s): s is number => s !== null);
    const avgScore = scores.length
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
      : null;
    return {
      id: session.id,
      difficulty: session.difficulty,
      status: session.status,
      createdAt: session.createdAt,
      completedAt: session.completedAt,
      topic: session.topic,
      turnCount: session.turns.length,
      avgScore,
    };
  });

  return {
    items: summarized,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getInterviewSession(userId: string, sessionId: string) {
  const session = await prisma.interviewSession.findUnique({
    where: { id: sessionId },
    include: { turns: { orderBy: { turnNumber: "asc" } }, topic: true },
  });

  // Not-found and not-yours both 404 — don't reveal that another user's
  // session id is valid.
  if (!session || session.userId !== userId) {
    throw ApiError.notFound("Interview session not found");
  }

  return session;
}

export async function submitAnswer(params: {
  userId: string;
  sessionId: string;
  turnNumber: number;
  answer: string;
}) {
  const session = await getInterviewSession(params.userId, params.sessionId);

  if (session.status !== "IN_PROGRESS") {
    throw ApiError.badRequest("This interview session has already ended");
  }

  const turn = session.turns.find((t) => t.turnNumber === params.turnNumber);
  if (!turn) {
    throw ApiError.notFound(`Turn ${params.turnNumber} not found in this session`);
  }
  if (turn.answer !== null) {
    throw ApiError.conflict("This turn has already been answered");
  }
  // Only the latest turn can be answered — prevents answering out of order
  // if a client retries an old request.
  const latestTurnNumber = Math.max(...session.turns.map((t) => t.turnNumber));
  if (params.turnNumber !== latestTurnNumber) {
    throw ApiError.badRequest("Only the current turn can be answered");
  }

  const isFinalTurn = params.turnNumber >= MAX_TURNS;

  const { systemInstruction, prompt } = buildEvaluationPrompt({
    topicName: session.topic?.name ?? "general software engineering",
    difficulty: session.difficulty,
    question: turn.question,
    answer: params.answer,
    isFinalTurn,
  });

  const evaluation = await generateStructured({
    systemInstruction,
    prompt,
    responseSchema: evaluationResponseSchema,
    zodSchema: evaluationZodSchema,
  });

  // Cap enforced server-side regardless of what the model returned — never
  // trust the model's judgment alone for a resource-consuming decision.
  const shouldAskFollowUp = !isFinalTurn && evaluation.followUpQuestion !== null;

  await prisma.$transaction(async (tx) => {
    await tx.interviewQA.update({
      where: { id: turn.id },
      data: {
        answer: params.answer,
        feedback: evaluation.feedback,
        score: evaluation.score,
      },
    });

    if (shouldAskFollowUp) {
      await tx.interviewQA.create({
        data: {
          sessionId: session.id,
          turnNumber: params.turnNumber + 1,
          question: evaluation.followUpQuestion as string,
        },
      });
    } else {
      await tx.interviewSession.update({
        where: { id: session.id },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
    }
  });

  return getInterviewSession(params.userId, params.sessionId);
}
