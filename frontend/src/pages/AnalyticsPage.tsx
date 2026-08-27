import { useEffect, useState } from "react";
import { api, ApiRequestError } from "../api/client";
import type { AnalyticsOverview, TopicBreakdownEntry, TrendPoint } from "../api/types";
import { Layout } from "../components/Layout";
import { ScoreTrendChart } from "../components/ScoreTrendChart";
import { tierFor } from "../components/ScoreStamp";

export function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [topics, setTopics] = useState<TopicBreakdownEntry[] | null>(null);
  const [trend, setTrend] = useState<TrendPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<AnalyticsOverview>("/api/analytics/overview"),
      api.get<TopicBreakdownEntry[]>("/api/analytics/topics"),
      api.get<TrendPoint[]>("/api/analytics/trend"),
    ])
      .then(([o, t, tr]) => {
        setOverview(o);
        setTopics(t);
        setTrend(tr);
      })
      .catch((err) =>
        setError(err instanceof ApiRequestError ? err.message : "Couldn't load your progress")
      );
  }, []);

  if (error) {
    return (
      <Layout>
        <p className="rounded border border-bad/30 bg-badDim px-3 py-2 font-mono text-xs text-bad">
          {error}
        </p>
      </Layout>
    );
  }

  const loading = !overview || !topics || !trend;

  return (
    <Layout>
      <p className="font-mono text-xs uppercase tracking-widest text-faint">Your progress</p>
      <h1 className="mt-1 font-display text-3xl text-ink">Analytics</h1>

      {loading ? (
        <div className="mt-8 animate-pulse space-y-3">
          <div className="h-20 rounded-md bg-surface" />
          <div className="h-40 rounded-md bg-surface" />
          <div className="h-32 rounded-md bg-surface" />
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Sessions" value={overview.totalSessions} />
            <StatCard label="Completed" value={overview.completedSessions} />
            <StatCard
              label="Avg score"
              value={overview.avgScore !== null ? overview.avgScore.toFixed(1) : "—"}
            />
            <StatCard
              label="Streak"
              value={overview.currentStreak}
              suffix={overview.currentStreak === 1 ? "day" : "days"}
            />
          </div>

          <section className="mt-10">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Score trend</h2>
            <div className="mt-3 rounded-lg border border-hairline p-4">
              <ScoreTrendChart points={trend} />
            </div>
          </section>

          <section className="mt-10">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted">By topic</h2>
            {topics.length === 0 ? (
              <p className="mt-3 font-mono text-xs text-faint">No topic data yet.</p>
            ) : (
              <div className="mt-3 flex flex-col gap-3">
                {topics.map((t) => (
                  <TopicRow key={t.slug} entry={t} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </Layout>
  );
}

function StatCard({ label, value, suffix }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="rounded-lg border border-hairline bg-surface p-4">
      <p className="font-mono text-[10px] uppercase tracking-wider text-faint">{label}</p>
      <p className="mt-1.5 font-mono text-2xl text-ink">
        {value}
        {suffix && <span className="ml-1 text-xs text-faint">{suffix}</span>}
      </p>
    </div>
  );
}

function solidBarClass(score: number): string {
  if (score >= 8) return "bg-good";
  if (score >= 5) return "bg-amber";
  return "bg-bad";
}

function TopicRow({ entry }: { entry: TopicBreakdownEntry }) {
  const tier = entry.avgScore !== null ? tierFor(entry.avgScore) : null;
  const barWidth = entry.avgScore !== null ? `${(entry.avgScore / 10) * 100}%` : "0%";

  return (
    <div className="rounded-lg border border-hairline p-4">
      <div className="flex items-center justify-between">
        <p className="font-display text-base text-ink">{entry.name}</p>
        <p className="font-mono text-xs text-faint">
          {entry.completedCount}/{entry.sessionCount} completed
        </p>
      </div>
      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-bg">
        <div
          className={`h-full rounded-full ${entry.avgScore !== null ? solidBarClass(entry.avgScore) : ""}`}
          style={{ width: barWidth }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="font-mono text-[11px] text-faint">
          {entry.lastPracticedAt
            ? `Last practiced ${new Date(entry.lastPracticedAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              })}`
            : "Not practiced yet"}
        </span>
        {entry.avgScore !== null && (
          <span className={`font-mono text-sm ${tier?.text}`}>{entry.avgScore.toFixed(1)}/10</span>
        )}
      </div>
    </div>
  );
}
