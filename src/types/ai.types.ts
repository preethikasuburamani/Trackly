import type { Timestamp } from "firebase/firestore";

export interface AIAnalysis {
  summary: string;
  keyResponsibilities: string[];
  skills: string[];
  preferredSkills: string[];
  technologies: string[];
  qualifications: string[];
  keywords: string[];
  atsKeywords: string[];
  missingSkills: string[];
  resumeSuggestions: string[];
  interviewQuestions: string[];
  careerAdvice: string[];
  nextSteps: string[];
  matchScore: number;
  atsScore: number;
  recommendations: string[];
}

export interface AIHistoryDocument {
  id?: string;
  userId: string;
  jobDescription: string;
  analysis: AIAnalysis;
  createdAt: Timestamp | null;
}

export interface AnalyzeJobInput {
  jobDescription: string;
}

export type CVImprovementPriority = "high" | "medium" | "low";
export type InterviewQuestionCategory =
  | "general"
  | "technical"
  | "behavioural"
  | "experience"
  | "gap"
  | "role-specific";

export interface CVImprovementSuggestion {
  section: string;
  issue: string;
  recommendation: string;
  example?: string;
  priority: CVImprovementPriority;
}

export interface InterviewQuestion {
  category: InterviewQuestionCategory;
  question: string;
  reason: string;
  preparationTip: string;
}

export interface CVJobAnalysis {
  overallSummary: string;
  atsScore: number;
  atsScoreLabel: string;
  atsScoreReasoning: string[];
  jobFitScore: number;
  jobFitSummary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  partiallyMatchedKeywords: string[];
  matchedSkills: string[];
  missingSkills: string[];
  partiallyMatchedSkills: string[];
  matchedTechnologies: string[];
  missingTechnologies: string[];
  relevantExperience: string[];
  qualificationMatch: string[];
  experienceGaps: string[];
  potentialConcerns: string[];
  keyJobRequirements: string[];
  keyResponsibilities: string[];
  cvStrengths: string[];
  cvWeaknesses: string[];
  cvImprovementSuggestions: CVImprovementSuggestion[];
  recommendedCvKeywords: string[];
  interviewQuestions: InterviewQuestion[];
  applicationRecommendation: string;
  priorityActions: string[];
  learningRecommendations: string[];
  finalVerdict: string;
}

export interface AnalyzeCvAgainstJobInput {
  cvText: string;
  jobDescription: string;
}

export interface CVJobHistoryDocument {
  id?: string;
  userId: string;
  cvFileName: string;
  jobDescription: string;
  analysis: CVJobAnalysis;
  analysisType: "cv-job-match";
  createdAt: Timestamp | null;
}
