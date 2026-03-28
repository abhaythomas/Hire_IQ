interface Props {
  score: number; // 0–100
}

export function ScoreRing({ score }: Props) {
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const progress = circ - (score / 100) * circ;

  const color =
    score >= 70 ? "#2CB67D" : score >= 45 ? "#F5A623" : "#E8332A";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width={128} height={128} viewBox="0 0 128 128">
        {/* track */}
        <circle
          cx={64} cy={64} r={radius}
          fill="none"
          stroke="#242424"
          strokeWidth={10}
        />
        {/* progress */}
        <circle
          cx={64} cy={64} r={radius}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={progress}
          transform="rotate(-90 64 64)"
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
        <text
          x={64} y={64}
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontSize={28}
          fontWeight={700}
          fontFamily="'Fraunces', serif"
        >
          {score}
        </text>
      </svg>
      <span style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase", color: "#666" }}>
        Match Score
      </span>
    </div>
  );
}
