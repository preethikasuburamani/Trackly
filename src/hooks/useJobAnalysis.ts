import { useState } from "react";
import AIService from "../services/ai.service";
import type { AnalyzeCvAgainstJobInput, CVJobAnalysis } from "../types/ai.types";

export const useJobAnalysis = () => {
  const [analysis, setAnalysis] = useState<CVJobAnalysis | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [cvFileName, setCvFileName] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const analyze = async (input: AnalyzeCvAgainstJobInput, fileName: string) => {
    if (isAnalyzing) return null;
    setIsAnalyzing(true);
    setError("");
    setAnalysis(null);
    try {
      const result = await AIService.analyzeCvAgainstJob(input);
      setJobDescription(input.jobDescription.trim());
      setCvFileName(fileName);
      setAnalysis(result);
      return result;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to analyse your CV.");
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const save = async (userId: string) => {
    if (!analysis) return false;
    setIsSaving(true);
    setError("");
    try {
      await AIService.saveAnalysis(userId, cvFileName, jobDescription, analysis);
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this analysis.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const clear = () => {
    setAnalysis(null);
    setJobDescription("");
    setCvFileName("");
    setError("");
  };

  return { analysis, isAnalyzing, isSaving, error, analyze, save, clear };
};
