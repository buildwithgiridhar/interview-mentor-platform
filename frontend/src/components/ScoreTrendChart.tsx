import type { TrendPoint } from "../api/types";

const WIDTH = 600;
const HEIGHT = 160;
const PAD = 24;

export function ScoreTrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-hairline">
        <p className="font-mono text-xs text-faint">Complete an interview to see your trend</p>
      </div>
    );
  }

  const xFor = (i: number) =>
    points.length === 1
      ? WIDTH / 2
      : PAD + (i / (points.length - 1)) * (WIDTH - PAD * 2);
  // Fixed 1–10 scale (not auto-fit to data) — a jump from 8 to 9 shouldn't
  // look as dramatic as a jump from 2 to 9, so the axis stays anchored to
  // the actual scoring scale rather than the data's own range.
  const yFor = (score: number) => HEIGHT - PAD - ((score - 1) / 9) * (HEIGHT - PAD * 2);

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(i)} ${yFor(p.avgScore)}`)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Score trend over time">
      {[1, 4, 7, 10].map((gridScore) => (
        <line
          key={gridScore}
          x1={PAD}
          x2={WIDTH - PAD}
          y1={yFor(gridScore)}
          y2={yFor(gridScore)}
          stroke="#2A2F38"
          strokeWidth={1}
        />
      ))}
      {points.length > 1 && <path d={linePath} fill="none" stroke="#E8B94A" strokeWidth={2} />}
      {points.map((p, i) => (
        <circle key={p.sessionId} cx={xFor(i)} cy={yFor(p.avgScore)} r={3.5} fill="#E8B94A" />
      ))}
    </svg>
  );
}
