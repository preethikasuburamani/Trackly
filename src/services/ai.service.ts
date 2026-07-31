import { collection, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import {
  cvJobAnalysisResponseFormat,
  cvJobAnalysisSystemPrompt,
} from "../prompts/cvJobAnalysis.prompt";
import type { AnalyzeCvAgainstJobInput, CVJobAnalysis } from "../types/ai.types";
import { parseCVJobAnalysis } from "../utils/aiResponseParser";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MAX_INPUT_LENGTH = 30_000;

interface OpenRouterResponse {
  model?: string;
  choices?: Array<{
    finish_reason?: string;
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
  }>;
}

export class AIServiceError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number, options?: ErrorOptions) {
    super(message, options);
    this.name = "AIServiceError";
    this.status = status;
  }
}

const validateText = (
  value: unknown,
  missingMessage: string,
  shortMessage: string,
): string => {
  if (typeof value !== "string" || !value.trim()) throw new AIServiceError(missingMessage);
  const cleaned = value.trim();
  if (cleaned.length < 100) throw new AIServiceError(shortMessage);
  if (cleaned.length > MAX_INPUT_LENGTH) {
    throw new AIServiceError("CV and job description text must each be under 30,000 characters.");
  }
  return cleaned;
};

export const validateCVJobInput = (input: AnalyzeCvAgainstJobInput): AnalyzeCvAgainstJobInput => ({
  cvText: validateText(input?.cvText, "Please upload or paste a valid CV.", "Please upload or paste a valid CV."),
  jobDescription: validateText(
    input?.jobDescription,
    "Please paste a complete job description.",
    "Please paste a complete job description.",
  ),
});

export const openRouterErrorMessage = (status: number): string => {
  if (status === 401) return "Your OpenRouter API key is invalid or unavailable.";
  if (status === 402) return "The selected model or OpenRouter account cannot process this request.";
  if (status === 404) return "The selected free AI model is currently unavailable.";
  if (status === 429) return "The free AI service has reached its temporary request limit. Please try again later.";
  if (status >= 500) return "The AI provider is temporarily unavailable. Please try again.";
  return "We could not analyse your CV right now. Please try again.";
};

class AIService {
  private pendingAnalysis: Promise<CVJobAnalysis> | null = null;

  analyzeCvAgainstJob(input: AnalyzeCvAgainstJobInput): Promise<CVJobAnalysis> {
    if (this.pendingAnalysis) return this.pendingAnalysis;
    this.pendingAnalysis = this.requestAnalysis(input).finally(() => {
      this.pendingAnalysis = null;
    });
    return this.pendingAnalysis;
  }

  private async requestAnalysis(input: AnalyzeCvAgainstJobInput): Promise<CVJobAnalysis> {
    const { cvText, jobDescription } = validateCVJobInput(input);

    // SECURITY WARNING: Vite embeds this key in the browser bundle. This direct
    // request is suitable only for local/private testing, never public production.
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
    const model = import.meta.env.VITE_OPENROUTER_MODEL || "openrouter/free";
    if (!apiKey) {
      throw new AIServiceError(
        "OpenRouter API key is missing. Add VITE_OPENROUTER_API_KEY to your local environment file.",
      );
    }
    if (model !== "openrouter/free") {
      throw new AIServiceError("Only the openrouter/free model is allowed.");
    }

    let response: Response;
    try {
      response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "Trackly AI Career Assistant",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: cvJobAnalysisSystemPrompt },
            {
              role: "user",
              content: `CANDIDATE CV:\n\n${cvText}\n\nJOB DESCRIPTION:\n\n${jobDescription}\n\nTASK:\n\nCompare the candidate CV directly against the job description and return the required JSON analysis.`,
            },
          ],
          temperature: 0.2,
          max_tokens: 6000,
          response_format: cvJobAnalysisResponseFormat,
          provider: { require_parameters: true },
        }),
      });
    } catch (cause) {
      throw new AIServiceError(
        "Unable to connect to the AI service. Check your internet connection and try again.",
        undefined,
        { cause },
      );
    }

    if (!response.ok) throw new AIServiceError(openRouterErrorMessage(response.status), response.status);

    let responseData: OpenRouterResponse;
    try {
      responseData = await response.json() as OpenRouterResponse;
    } catch (cause) {
      throw new AIServiceError("The AI returned an unexpected response. Please try again.", undefined, { cause });
    }

    const choice = responseData.choices?.[0];
    if (choice?.finish_reason === "length") {
      throw new AIServiceError("The AI response was cut off before completion. Please try again.");
    }
    const rawContent = choice?.message?.content;
    const content = typeof rawContent === "string"
      ? rawContent
      : rawContent?.map((part) => part.text ?? "").join("");
    if (!content) throw new AIServiceError("The AI returned an empty response. Please try again.");
    try {
      return parseCVJobAnalysis(content);
    } catch (cause) {
      throw new AIServiceError("The AI returned an unexpected response. Please try again.", undefined, { cause });
    }
  }

  async saveAnalysis(
    userId: string,
    cvFileName: string,
    jobDescription: string,
    analysis: CVJobAnalysis,
  ) {
    if (!auth.currentUser || auth.currentUser.uid !== userId) {
      throw new AIServiceError("You must be signed in to save an analysis.");
    }
    const reference = doc(collection(db, "aiHistory"));
    await setDoc(reference, {
      id: reference.id,
      userId: auth.currentUser.uid,
      cvFileName,
      jobDescription,
      analysis,
      analysisType: "cv-job-match",
      createdAt: serverTimestamp(),
    });
    return reference;
  }
}

export default new AIService();
