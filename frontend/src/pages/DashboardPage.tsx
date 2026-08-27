import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, ApiRequestError } from "../api/client";
import type { InterviewSessionSummary, PaginatedSessions } from "../api/types";
import { Layout } from "../components/Layout";
import { ScoreStamp } from "../components/ScoreStamp";

export function DashboardPage() {
  const [data, setData] = useState<PaginatedSessions | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<PaginatedSessions>("/api/interviews?limit=20")
      .then(setData)
      .catch((err) =>
        setError(err instanceof ApiRequestError ? err.message : "Couldn't load your sessions")
      );
  }, []);

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-faint">Your record</p>
          <h1 className="mt-1 font-display text-3xl text-ink">Past interviews</h1>
        </div>
        <Link
          to="/new"
          className="rounded-md bg-amber px-4 py-2 font-mono text-sm font-medium text-bg transition hover:bg-amber/90"
        >
          New interview
        </Link>
      </div>

      {error && (
        <p className="rounded border border-bad/30 bg-badDim px-3 py-2 font-mono text-xs text-bad">
          {error}
        </p>
      )}

      {!data && !error && (
        <div className="animate-pulse space-y-2">
          <div className="h-16 rounded-md bg-surface" />
          <div className="h-16 rounded-md bg-surface" />
          <div className="h-16 rounded-md bg-surface" />
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-lg border border-dashed border-hairline p-10 text-center">
          <p className="font-display text-lg text-ink">No interviews yet</p>
          <p className="mt-1 font-mono text-xs text-muted">
            Start one to see it show up here.
          </p>
          <Link
            to="/new"
            className="mt-5 inline-block rounded-md bg-amber px-5 py-2 font-mono text-sm font-medium text-bg transition hover:bg-amber/90"
          >
            Start your first interview
          </Link>
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className="flex flex-col divide-y divide-hairline rounded-lg border border-hairline">
          {data.items.map((session) => (
            <SessionRow key={session.id} session={session} />
          ))}
        </div>
      )}
    </Layout>
  );
}

function SessionRow({ session }: { session: InterviewSessionSummary }) {
  const date = new Date(session.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link
      to={`/interview/${session.id}`}
      className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-surface"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-display text-base text-ink">
            {session.topic?.name ?? "General"}
          </p>
          <DifficultyTag difficulty={session.difficulty} />
        </div>
        <p className="mt-1 font-mono text-[11px] text-faint">
          {date} · {session.turnCount} {session.turnCount === 1 ? "question" : "questions"}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {session.status === "IN_PROGRESS" ? (
          <span className="rounded-full border border-amber/40 bg-amberDim px-3 py-1 font-mono text-[11px] text-amber">
            Continue
          </span>
        ) : session.avgScore !== null ? (
          <ScoreStamp score={session.avgScore} size="sm" />
        ) : (
          <span className="font-mono text-xs text-faint">—</span>
        )}
      </div>
    </Link>
  );
}

function DifficultyTag({ difficulty }: { difficulty: string }) {
  return (
    <span className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-faint">
      {difficulty}
    </span>
  );
}
