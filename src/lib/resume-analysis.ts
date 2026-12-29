// Shared by the browser and netlify/functions/analyze-resume.mts, so keep it
// free of browser-only and server-only imports.

export const MIN_RESUME_CHARS = 50;
export const MAX_RESUME_CHARS = 30_000;

/** Weights add up to 100. The model scores each category; the total is computed here. */
export const SCORE_CATEGORIES = [
  { key: "experience", label: "Experience & impact", weight: 30 },
  { key: "skills", label: "Skills", weight: 25 },
  { key: "keywords", label: "ATS keywords", weight: 15 },
  { key: "structure", label: "Structure & sections", weight: 15 },
  { key: "writing", label: "Grammar & readability", weight: 15 },
] as const;

export type ScoreCategoryKey = (typeof SCORE_CATEGORIES)[number]["key"];

export interface CategoryScore {
  score: number;
  feedback: string;
}

export type ScoreMap = Partial<Record<ScoreCategoryKey, CategoryScore>>;

export interface JobRecommendation {
  title: string;
  company_type: string;
  requirements: string;
  salary_range: string;
  match_score: number;
  growth_potential: string;
  why_good_fit: string;
}

export interface ResumeAnalysis {
  scores: Record<ScoreCategoryKey, CategoryScore>;
  skills: string[];
  experience_years: number;
  education: Array<{ degree: string; institution: string; year: string }>;
  job_recommendations: JobRecommendation[];
  strengths: string[];
  improvements: string[];
}

/** One JSON object per line in the /api/analyze-resume response. */
export type AnalysisEvent =
  | { type: "score"; key: ScoreCategoryKey; value: CategoryScore }
  | { type: "result"; analysis: ResumeAnalysis }
  | { type: "error"; message: string };

/** Weighted average of the categories scored so far, or null before the first one. */
export const overallScore = (scores: ScoreMap): number | null => {
  let total = 0;
  let weights = 0;
  for (const { key, weight } of SCORE_CATEGORIES) {
    const entry = scores[key];
    if (!entry) continue;
    total += entry.score * weight;
    weights += weight;
  }
  return weights === 0 ? null : Math.round(total / weights);
};
