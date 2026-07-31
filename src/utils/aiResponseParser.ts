import type {
  CVImprovementPriority,
  CVImprovementSuggestion,
  CVJobAnalysis,
  InterviewQuestion,
  InterviewQuestionCategory,
} from "../types/ai.types";

const arrayFields = [
  "atsScoreReasoning", "matchedKeywords", "missingKeywords",
  "partiallyMatchedKeywords", "matchedSkills", "missingSkills",
  "partiallyMatchedSkills", "matchedTechnologies", "missingTechnologies",
  "relevantExperience", "qualificationMatch", "experienceGaps",
  "potentialConcerns", "keyJobRequirements", "keyResponsibilities",
  "cvStrengths", "cvWeaknesses", "recommendedCvKeywords", "priorityActions",
  "learningRecommendations",
] as const;

const priorities = new Set<CVImprovementPriority>(["high", "medium", "low"]);
const categories = new Set<InterviewQuestionCategory>([
  "general", "technical", "behavioural", "experience", "gap", "role-specific",
]);
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(text).filter(Boolean) : [];
const score = (value: unknown) => {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric)
    ? Math.min(100, Math.max(0, Math.round(numeric)))
    : 0;
};

export const atsScoreLabel = (value: number): string =>
  value >= 90 ? "Excellent match"
    : value >= 75 ? "Strong match"
      : value >= 60 ? "Moderate match"
        : value >= 40 ? "Weak match"
          : "Poor match";

const suggestions = (value: unknown): CVImprovementSuggestion[] =>
  Array.isArray(value) ? value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const data = item as Record<string, unknown>;
    const priority = priorities.has(data.priority as CVImprovementPriority)
      ? data.priority as CVImprovementPriority
      : "medium";
    const recommendation = text(data.recommendation);
    if (!recommendation) return [];
    return [{
      section: text(data.section),
      issue: text(data.issue),
      recommendation,
      example: text(data.example) || undefined,
      priority,
    }];
  }) : [];

const questions = (value: unknown): InterviewQuestion[] =>
  Array.isArray(value) ? value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const data = item as Record<string, unknown>;
    const question = text(data.question);
    if (!question) return [];
    const category = categories.has(data.category as InterviewQuestionCategory)
      ? data.category as InterviewQuestionCategory
      : "general";
    return [{
      category,
      question,
      reason: text(data.reason),
      preparationTip: text(data.preparationTip),
    }];
  }) : [];

const completeObjectAt = (source: string, start: number): string | null => {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === "\"") inString = false;
      continue;
    }
    if (character === "\"") inString = true;
    else if (character === "{") depth += 1;
    else if (character === "}" && --depth === 0) return source.slice(start, index + 1);
  }
  return null;
};

export const normalizeCVJobAnalysis = (value: unknown): CVJobAnalysis => {
  if (!value || typeof value !== "object") throw new Error("Invalid analysis.");
  const data = value as Record<string, unknown>;
  const ats = score(data.atsScore);
  const result = {
    overallSummary: text(data.overallSummary),
    atsScore: ats,
    atsScoreLabel: text(data.atsScoreLabel) || atsScoreLabel(ats),
    jobFitScore: score(data.jobFitScore),
    jobFitSummary: text(data.jobFitSummary),
    cvImprovementSuggestions: suggestions(data.cvImprovementSuggestions),
    interviewQuestions: questions(data.interviewQuestions),
    applicationRecommendation: text(data.applicationRecommendation),
    finalVerdict: text(data.finalVerdict),
  } as CVJobAnalysis;
  for (const field of arrayFields) result[field] = strings(data[field]);
  return result;
};

export const parseCVJobAnalysis = (content: string): CVJobAnalysis => {
  const cleaned = content.trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!cleaned) throw new Error("Empty AI response.");
  for (let start = cleaned.indexOf("{"); start >= 0; start = cleaned.indexOf("{", start + 1)) {
    const candidate = completeObjectAt(cleaned, start);
    if (!candidate) continue;
    try {
      return normalizeCVJobAnalysis(JSON.parse(candidate));
    } catch {
      // Try the next complete object.
    }
  }
  throw new Error("No valid analysis JSON found.");
};
