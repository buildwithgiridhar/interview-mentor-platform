import { prisma } from "../config/prisma";

interface TopicBreakdownRow {
  slug: string;
  name: string;
  session_count: bigint | number;
  completed_count: bigint | number;
  avg_score: number | null;
  last_practiced_at: Date | null;
}

interface TrendRow {
  id: string;
  completedAt: Date;
  avg_score: number | null;
}

export async function getOverview(userId: string) {
  const [totalSessions, completedSessions, scoreAgg, practiceDates] = await Promise.all([
    prisma.interviewSession.count({ where: { userId } }),
    prisma.interviewSession.count({ where: { userId, status: "COMPLETED" } }),
    prisma.interviewQA.aggregate({
      where: { session: { userId }, score: { not: null } },
      _avg: { score: true },
      _count: { score: true },
    }),
    prisma.interviewSession.findMany({
      where: { userId },
      select: { createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    totalSessions,
    completedSessions,
    inProgressSessions: totalSessions - completedSessions,
    avgScore: scoreAgg._avg.score !== null ? round1(scoreAgg._avg.score) : null,
    scoredAnswers: scoreAgg._count.score,
    currentStreak: computeStreak(practiceDates.map((s) => s.createdAt)),
  };
}

// Real SQL aggregation, not application-side grouping — a LEFT JOIN so
// sessions with no topic ("General") still show up under a synthetic
// bucket via COALESCE, rather than silently vanishing from the report.
export async function getTopicBreakdown(userId: string) {
  const rows = await prisma.$queryRaw<TopicBreakdownRow[]>`
    SELECT
      COALESCE(t.slug, 'general') AS slug,
      COALESCE(t.name, 'General') AS name,
      COUNT(DISTINCT s.id)::int AS session_count,
      COUNT(DISTINCT CASE WHEN s.status = 'COMPLETED' THEN s.id END)::int AS completed_count,
      AVG(qa.score)::float AS avg_score,
      MAX(s."createdAt") AS last_practiced_at
    FROM "InterviewSession" s
    LEFT JOIN "Topic" t ON t.id = s."topicId"
    LEFT JOIN "InterviewQA" qa ON qa."sessionId" = s.id AND qa.score IS NOT NULL
    WHERE s."userId" = ${userId}
    GROUP BY t.slug, t.name
    ORDER BY session_count DESC
  `;

  return rows.map((r) => ({
    slug: r.slug,
    name: r.name,
    sessionCount: Number(r.session_count),
    completedCount: Number(r.completed_count),
    avgScore: r.avg_score !== null ? round1(r.avg_score) : null,
    lastPracticedAt: r.last_practiced_at,
  }));
}

export async function getScoreTrend(userId: string) {
  const rows = await prisma.$queryRaw<TrendRow[]>`
    SELECT s.id, s."completedAt", AVG(qa.score)::float AS avg_score
    FROM "InterviewSession" s
    JOIN "InterviewQA" qa ON qa."sessionId" = s.id AND qa.score IS NOT NULL
    WHERE s."userId" = ${userId} AND s.status = 'COMPLETED'
    GROUP BY s.id, s."completedAt"
    ORDER BY s."completedAt" ASC
  `;

  return rows
    .filter((r) => r.avg_score !== null)
    .map((r) => ({
      sessionId: r.id,
      completedAt: r.completedAt,
      avgScore: round1(r.avg_score as number),
    }));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

// Counts consecutive calendar days (UTC) of at least one session, working
// backwards from today. A gap of more than one day breaks the streak.
// Known limitation: uses UTC day boundaries rather than the user's local
// timezone, so a late-night session near midnight could land on either
// side depending on where the user is — acceptable for a first version,
// worth revisiting if timezone-accurate streaks matter later.
function computeStreak(timestamps: Date[]): number {
  if (timestamps.length === 0) return 0;

  const dayStrings = new Set(timestamps.map((d) => d.toISOString().slice(0, 10)));

  let streak = 0;
  const cursor = new Date();
  cursor.setUTCHours(0, 0, 0, 0);

  while (dayStrings.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}
