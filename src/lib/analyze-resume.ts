import {
  MAX_RESUME_CHARS,
  type AnalysisEvent,
  type CategoryScore,
  type ResumeAnalysis,
  type ScoreCategoryKey,
} from "./resume-analysis";

/** Sends resume text for AI analysis, reporting each category score as it arrives. */
export const requestAnalysis = async (
  text: string,
  onScore: (key: ScoreCategoryKey, value: CategoryScore) => void,
): Promise<ResumeAnalysis> => {
  const response = await fetch("/api/analyze-resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: text.slice(0, MAX_RESUME_CHARS) }),
  });

  if (!response.ok || !response.body) {
    if (response.status === 429) throw new Error("Too many analyses in a short time. Please wait a minute and try again.");
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? "The AI analysis could not be started. Please try again.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line) continue;
      const event = JSON.parse(line) as AnalysisEvent;
      if (event.type === "score") onScore(event.key, event.value);
      else if (event.type === "result") return event.analysis;
      else throw new Error(event.message);
    }
  }

  throw new Error("The connection closed before the analysis finished. Please try again.");
};
