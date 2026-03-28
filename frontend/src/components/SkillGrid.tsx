import { SkillMatch } from "../types";

interface Props {
  skills: SkillMatch[];
}

export function SkillGrid({ skills }: Props) {
  return (
    <div>
      <div style={styles.label}>Skill Breakdown</div>
      <div style={styles.grid}>
        {skills.map((s, i) => (
          <div key={i} style={{ ...styles.pill, borderColor: s.present ? "#1d5c3f" : "#4a1a1a" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: s.present ? "#2CB67D" : "#E8332A", fontSize: 12 }}>
                {s.present ? "✓" : "✗"}
              </span>
              <span style={{ ...styles.skillName, color: s.present ? "#EBEBEB" : "#888" }}>
                {s.skill}
              </span>
            </div>
            <div style={styles.notes}>{s.notes}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  label: {
    fontSize: 9,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    color: "#E8332A",
    marginBottom: 12,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: 1,
    background: "#242424",
    border: "1px solid #242424",
  },
  pill: {
    background: "#141414",
    padding: "10px 14px",
    border: "1px solid transparent",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  skillName: {
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: "0.04em",
  },
  notes: {
    fontSize: 10,
    color: "#666",
    lineHeight: 1.5,
    paddingLeft: 18,
  },
};
