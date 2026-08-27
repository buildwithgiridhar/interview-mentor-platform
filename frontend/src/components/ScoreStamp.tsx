interface ScoreStampProps {
  score: number;
  size?: "lg" | "sm";
}

export function tierFor(score: number) {
  if (score >= 8) return { text: "text-good", ring: "ring-good/40", bg: "bg-goodDim" };
  if (score >= 5) return { text: "text-amber", ring: "ring-amber/40", bg: "bg-amberDim" };
  return { text: "text-bad", ring: "ring-bad/40", bg: "bg-badDim" };
}

export function ScoreStamp({ score, size = "lg" }: ScoreStampProps) {
  const tier = tierFor(score);
  const isSmall = size === "sm";
  return (
    <div
      className={`inline-flex shrink-0 items-baseline gap-0.5 rounded-md ${tier.bg} ${tier.ring} ring-1 ${
        isSmall ? "px-2 py-1 rotate-0" : "px-3 py-1.5 -rotate-2 animate-stamp"
      }`}
      aria-label={`Score: ${score} out of 10`}
    >
      <span className={`font-mono font-semibold ${tier.text} ${isSmall ? "text-sm" : "text-2xl"}`}>
        {score}
      </span>
      <span className={`font-mono text-faint ${isSmall ? "text-[10px]" : "text-xs"}`}>/10</span>
    </div>
  );
}
