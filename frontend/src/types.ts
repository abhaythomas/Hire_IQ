export interface SkillMatch {
  skill: string;
  present: boolean;
  notes: string;
}

export type Verdict = "Strong Match" | "Possible Match" | "Not a Match";

export interface ScreenResult {
  overall_score: number;
  verdict: Verdict;
  summary: string;
  strengths: string[];
  gaps: string[];
  recommendation: string;
  skill_breakdown: SkillMatch[];
}

export interface ScreenRequest {
  jd: string;
  resume: string;
}

export type AppState = "idle" | "loading" | "result" | "error";
