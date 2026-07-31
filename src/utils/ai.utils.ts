import type { AIAnalysis } from "../types/ai.types";

const stringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];

const score = (value: unknown): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? Math.min(100, Math.max(0, Math.round(parsed))) : 0;
};

export const normalizeAIAnalysis = (value: unknown): AIAnalysis => {
  if (!value || typeof value !== "object") {
    throw new Error("The AI returned an invalid analysis.");
  }

  const data = value as Record<string, unknown>;
  return {
    summary: typeof data.summary === "string" ? data.summary.trim() : "",
    keyResponsibilities: stringArray(data.keyResponsibilities),
    skills: stringArray(data.skills),
    preferredSkills: stringArray(data.preferredSkills),
    technologies: stringArray(data.technologies),
    qualifications: stringArray(data.qualifications),
    keywords: stringArray(data.keywords),
    atsKeywords: stringArray(data.atsKeywords),
    missingSkills: stringArray(data.missingSkills),
    resumeSuggestions: stringArray(data.resumeSuggestions),
    interviewQuestions: stringArray(data.interviewQuestions),
    careerAdvice: stringArray(data.careerAdvice),
    nextSteps: stringArray(data.nextSteps),
    matchScore: score(data.matchScore),
    atsScore: score(data.atsScore),
    recommendations: stringArray(data.recommendations),
  };
};

const completeJSONObjectAt = (text: string, start: number): string | null => {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < text.length; index += 1) {
    const character = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === "\"") inString = false;
      continue;
    }
    if (character === "\"") inString = true;
    else if (character === "{") depth += 1;
    else if (character === "}" && --depth === 0) return text.slice(start, index + 1);
  }
  return null;
};

export const parseAIAnalysis = (content: string): AIAnalysis => {
  const cleaned = content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) throw new Error("Empty AI response.");

  for (let start = cleaned.indexOf("{"); start >= 0; start = cleaned.indexOf("{", start + 1)) {
    const candidate = completeJSONObjectAt(cleaned, start);
    if (!candidate) continue;
    try {
      return normalizeAIAnalysis(JSON.parse(candidate));
    } catch {
      // Continue until the first complete, valid JSON object is found.
    }
  }
  throw new Error("No valid AI analysis JSON was found.");
};

export const scoreTone = (value: number) =>
  value >= 75 ? "good" : value >= 50 ? "medium" : "low";
