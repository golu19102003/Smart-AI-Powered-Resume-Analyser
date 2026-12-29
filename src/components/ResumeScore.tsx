import { Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { SCORE_CATEGORIES, overallScore, type ScoreMap } from "@/lib/resume-analysis";

interface ResumeScoreProps {
  scores: ScoreMap;
  /** True while scores are still arriving. */
  live?: boolean;
}

const verdict = (score: number) => {
  if (score >= 90) return "Outstanding";
  if (score >= 75) return "Strong";
  if (score >= 60) return "Decent, with gaps to fix";
  if (score >= 40) return "Needs work";
  return "Needs major changes";
};

const ResumeScore = ({ scores, live = false }: ResumeScoreProps) => {
  const total = overallScore(scores);
  const scored = SCORE_CATEGORIES.filter(({ key }) => scores[key]).length;

  return (
    <div className="grid gap-6 md:grid-cols-[180px_1fr] md:items-center">
      <div className="text-center" aria-live="polite">
        <p className="text-sm font-medium text-muted-foreground">Resume score</p>
        <p className="my-1 text-6xl font-bold tabular-nums text-primary">
          {total ?? "–"}
          <span className="text-xl font-medium text-muted-foreground">/100</span>
        </p>
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          {live && <Loader2 className="h-4 w-4 animate-spin" />}
          {live
            ? scored === SCORE_CATEGORIES.length
              ? "Writing recommendations…"
              : `${scored} of ${SCORE_CATEGORIES.length} checks done`
            : total !== null && verdict(total)}
        </p>
      </div>

      <ul className="space-y-4">
        {SCORE_CATEGORIES.map(({ key, label }) => {
          const entry = scores[key];
          return (
            <li key={key}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">{label}</span>
                <span className="tabular-nums text-muted-foreground">{entry ? entry.score : "Checking…"}</span>
              </div>
              <Progress value={entry?.score ?? 0} aria-label={label} className="h-2" />
              {entry && <p className="mt-1 text-sm text-muted-foreground">{entry.feedback}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ResumeScore;
