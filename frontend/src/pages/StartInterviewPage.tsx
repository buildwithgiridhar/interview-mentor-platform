import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiRequestError } from "../api/client";
import type { Difficulty, InterviewSession, Topic } from "../api/types";
import { Layout } from "../components/Layout";

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "EASY", label: "Easy" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HARD", label: "Hard" },
];

export function StartInterviewPage() {
  const navigate = useNavigate();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("EASY");
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Topic[]>("/api/topics")
      .then(setTopics)
      .catch((err) =>
        setTopicsError(err instanceof ApiRequestError ? err.message : "Couldn't load topics")
      );
  }, []);

  async function handleStart() {
    setStarting(true);
    setStartError(null);
    try {
      const session = await api.post<InterviewSession>("/api/interviews", {
        topicSlug: selectedTopic ?? undefined,
        difficulty,
      });
      navigate(`/interview/${session.id}`);
    } catch (err) {
      setStartError(
        err instanceof ApiRequestError ? err.message : "Couldn't start the interview. Try again."
      );
      setStarting(false);
    }
  }

  return (
    <Layout>
      <div className="animate-riseIn">
        <p className="font-mono text-xs uppercase tracking-widest text-faint">New session</p>
        <h1 className="mt-2 font-display text-3xl text-ink">
          What would you like to be interviewed on?
        </h1>

        <section className="mt-10">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Topic</h2>
          {topicsError ? (
            <p className="mt-3 font-mono text-sm text-bad">{topicsError}</p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <TopicPill
                label="General"
                active={selectedTopic === null}
                onClick={() => setSelectedTopic(null)}
              />
              {topics.map((t) => (
                <TopicPill
                  key={t.id}
                  label={t.name}
                  active={selectedTopic === t.slug}
                  onClick={() => setSelectedTopic(t.slug)}
                />
              ))}
              {topics.length === 0 && !topicsError && (
                <span className="font-mono text-xs text-faint">Loading topics…</span>
              )}
            </div>
          )}
        </section>

        <section className="mt-8">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Difficulty</h2>
          <div className="mt-3 flex gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.value}
                onClick={() => setDifficulty(d.value)}
                className={`rounded-md border px-4 py-2 font-mono text-sm transition ${
                  difficulty === d.value
                    ? "border-amber/60 bg-amberDim text-amber"
                    : "border-hairline text-muted hover:border-hairline hover:text-ink"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </section>

        {startError && (
          <p className="mt-6 rounded border border-bad/30 bg-badDim px-3 py-2 font-mono text-xs text-bad">
            {startError}
          </p>
        )}

        <button
          onClick={handleStart}
          disabled={starting}
          className="mt-10 w-full rounded-md bg-amber py-3 font-mono text-sm font-medium text-bg transition hover:bg-amber/90 disabled:cursor-wait disabled:opacity-60 sm:w-auto sm:px-8"
        >
          {starting ? "Preparing your first question…" : "Start interview"}
        </button>
      </div>
    </Layout>
  );
}

function TopicPill({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
        active
          ? "border-amber/60 bg-amberDim text-amber"
          : "border-hairline text-muted hover:border-faint hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}
