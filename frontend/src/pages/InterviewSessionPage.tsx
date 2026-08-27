import { type FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiRequestError } from "../api/client";
import type { InterviewSession } from "../api/types";
import { Layout } from "../components/Layout";
import { ScoreStamp } from "../components/ScoreStamp";

export function InterviewSessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api
      .get<InterviewSession>(`/api/interviews/${id}`)
      .then(setSession)
      .catch((err) =>
        setLoadError(err instanceof ApiRequestError ? err.message : "Couldn't load this session")
      );
  }, [id]);

  async function handleSubmitAnswer(e: FormEvent) {
    e.preventDefault();
    if (!session || !id) return;
    const latestTurn = session.turns[session.turns.length - 1];
    if (!answer.trim()) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const updated = await api.post<InterviewSession>(
        `/api/interviews/${id}/turns/${latestTurn.turnNumber}/answer`,
        { answer: answer.trim() }
      );
      setSession(updated);
      setAnswer("");
    } catch (err) {
      setSubmitError(
        err instanceof ApiRequestError ? err.message : "Couldn't submit your answer. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <Layout>
        <div className="rounded-lg border border-bad/30 bg-badDim p-6 text-center">
          <p className="font-mono text-sm text-bad">{loadError}</p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-md border border-hairline px-4 py-2 font-mono text-xs text-muted hover:text-ink"
          >
            Back to setup
          </Link>
        </div>
      </Layout>
    );
  }

  if (!session) {
    return (
      <Layout>
        <div className="animate-pulse space-y-3">
          <div className="h-3 w-24 rounded bg-surface" />
          <div className="h-7 w-3/4 rounded bg-surface" />
          <div className="h-24 w-full rounded bg-surface" />
        </div>
      </Layout>
    );
  }

  const latestTurn = session.turns[session.turns.length - 1];
  const isAwaitingAnswer = session.status === "IN_PROGRESS" && latestTurn.answer === null;
  const isComplete = session.status === "COMPLETED";
  const scores = session.turns.map((t) => t.score).filter((s): s is number => s !== null);
  const avgScore = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;

  return (
    <Layout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Link to="/" className="font-mono text-[11px] text-faint transition hover:text-muted">
            ← Dashboard
          </Link>
          <p className="mt-1 font-mono text-xs uppercase tracking-widest text-faint">
            {session.topic?.name ?? "General"} · {session.difficulty}
          </p>
        </div>
        {isComplete && (
          <span className="rounded-full border border-good/40 bg-goodDim px-3 py-1 font-mono text-xs text-good">
            Complete
          </span>
        )}
      </div>

      <div className="flex flex-col gap-8">
        {session.turns.map((turn) => (
          <div key={turn.id} className="border-b border-hairline pb-8 last:border-b-0">
            <p className="font-mono text-xs text-faint">Q{turn.turnNumber}</p>
            <h2 className="mt-1.5 font-display text-xl leading-snug text-ink">{turn.question}</h2>

            {turn.answer !== null && (
              <div className="mt-4 rounded-md border-l-2 border-hairline bg-surface py-2 pl-4 pr-3">
                <p className="whitespace-pre-wrap font-mono text-sm text-muted">{turn.answer}</p>
              </div>
            )}

            {turn.feedback !== null && turn.score !== null && (
              <div className="mt-4 flex items-start gap-3 animate-riseIn">
                <ScoreStamp score={turn.score} />
                <p className="pt-1 text-sm leading-relaxed text-ink/90">{turn.feedback}</p>
              </div>
            )}
          </div>
        ))}

        {isAwaitingAnswer && (
          <form onSubmit={handleSubmitAnswer} className="flex flex-col gap-3">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={5}
              maxLength={4000}
              placeholder="Type your answer as you would say it out loud…"
              className="input resize-none font-mono text-sm leading-relaxed"
              disabled={submitting}
              autoFocus
            />
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-faint">{answer.length}/4000</span>
              {submitError && <span className="font-mono text-xs text-bad">{submitError}</span>}
              <button
                type="submit"
                disabled={submitting || !answer.trim()}
                className="rounded-md bg-amber px-6 py-2 font-mono text-sm font-medium text-bg transition hover:bg-amber/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Reviewing your answer…" : "Submit answer"}
              </button>
            </div>
          </form>
        )}

        {isComplete && (
          <div className="rounded-lg border border-hairline bg-surface p-6 text-center animate-riseIn">
            <p className="font-mono text-xs uppercase tracking-widest text-faint">
              Interview complete
            </p>
            {avgScore !== null && (
              <p className="mt-2 font-display text-4xl text-ink">
                {avgScore}
                <span className="text-lg text-faint"> / 10 average</span>
              </p>
            )}
            <button
              onClick={() => navigate("/new")}
              className="mt-6 rounded-md border border-hairline px-5 py-2 font-mono text-sm text-muted transition hover:border-amber/50 hover:text-amber"
            >
              Start another interview
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
