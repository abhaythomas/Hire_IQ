import { ScreenResult, Verdict } from "../types";
import { ScoreRing } from "./ScoreRing";
import { SkillGrid } from "./SkillGrid";

interface Props {
  result: ScreenResult;
  onReset: () => void;
}

const VERDICT_COLORS: Record<Verdict, { bg: string; border: string; text: string }> = {
  "Strong Match":   { bg: "rgba(44,182,125,0.08)", border: "#1d5c3f", text: "#2CB67D" },
  "Possible Match": { bg: "rgba(245,166,35,0.08)",  border: "#7a5200", text: "#F5A623" },
  "Not a Match":    { bg: "rgba(232,51,42,0.08)",   border: "#7A1B17", text: "#E8332A" },
};

export function ResultPanel({ result, onReset }: Props) {
  const vc = VERDICT_COLORS[result.verdict as Verdict] ?? VERDICT_COLORS["Possible Match"];

  return (
    <div style={styles.root}>

      {/* Header row */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <ScoreRing score={result.overall_score} />
          <div>
            <div
              style={{
                ...styles.verdictBadge,
                background: vc.bg,
                border: `1px solid ${vc.border}`,
                color: vc.text,
              }}
            >
              {result.verdict}
            </div>
            <p style={styles.summary}>{result.summary}</p>
          </div>
        </div>
        <button onClick={onReset} style={styles.resetBtn}>
          ← Screen another
        </button>
      </div>

      <Divider />

      {/* Strengths & Gaps */}
      <div style={styles.twoCol}>
        <div>
          <SectionLabel color="#2CB67D">Strengths</SectionLabel>
          <BulletList items={result.strengths} color="#2CB67D" />
        </div>
        <div>
          <SectionLabel color="#E8332A">Gaps</SectionLabel>
          <BulletList items={result.gaps} color="#E8332A" />
        </div>
      </div>

      <Divider />

      {/* Recommendation */}
      <div>
        <SectionLabel color="#78BFFF">Recruiter Recommendation</SectionLabel>
        <p style={styles.recommendation}>{result.recommendation}</p>
      </div>

      <Divider />

      {/* Skill breakdown */}
      <SkillGrid skills={result.skill_breakdown} />
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────

function SectionLabel({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <div style={{
      fontSize: 9, letterSpacing: "0.2em", textTransform: "uppercase",
      color, marginBottom: 12,
    }}>
      {children}
    </div>
  );
}

function BulletList({ items, color }: { items: string[]; color: string }) {
  return (
    <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{ color, fontSize: 11, marginTop: 2, flexShrink: 0 }}>→</span>
          <span style={{ fontSize: 13, color: "#B0B0B0", lineHeight: 1.6 }}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Divider() {
  return <hr style={{ border: "none", borderTop: "1px solid #242424", margin: "28px 0" }} />;
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    background: "#141414",
    border: "1px solid #242424",
    padding: "32px 36px",
    animation: "fadeUp 0.4s ease both",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 24,
    flexWrap: "wrap",
  },
  headerLeft: {
    display: "flex",
    gap: 28,
    alignItems: "flex-start",
    flexWrap: "wrap",
  },
  verdictBadge: {
    display: "inline-block",
    fontSize: 11,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    padding: "6px 14px",
    marginBottom: 12,
  },
  summary: {
    fontSize: 13,
    color: "#B0B0B0",
    lineHeight: 1.65,
    maxWidth: 520,
    margin: 0,
  },
  twoCol: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 40,
  },
  recommendation: {
    fontSize: 13,
    color: "#B0B0B0",
    lineHeight: 1.7,
    borderLeft: "2px solid #78BFFF",
    paddingLeft: 16,
    margin: 0,
  },
  resetBtn: {
    fontFamily: "'DM Mono', monospace",
    fontSize: 10,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: "#666",
    background: "transparent",
    border: "1px solid #242424",
    padding: "10px 16px",
    cursor: "pointer",
    flexShrink: 0,
    transition: "color 0.2s, border-color 0.2s",
  },
};
