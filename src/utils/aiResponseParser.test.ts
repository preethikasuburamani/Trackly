import { describe, expect, it } from "vitest";
import { parseCVJobAnalysis } from "./aiResponseParser";

const valid = JSON.stringify({
  overallSummary: "Good potential",
  atsScore: 75,
  jobFitScore: 70,
  cvImprovementSuggestions: [{
    section: "Experience", issue: "Limited evidence",
    recommendation: "Add outcomes", priority: "high",
  }],
  interviewQuestions: [{
    category: "technical", question: "How do you test React?",
    reason: "Testing is required", preparationTip: "Prepare an example",
  }],
});

describe("parseCVJobAnalysis", () => {
  it("parses valid JSON", () => expect(parseCVJobAnalysis(valid).atsScoreLabel).toBe("Strong match"));
  it("parses fenced JSON", () => expect(parseCVJobAnalysis(`\`\`\`json\n${valid}\n\`\`\``).jobFitScore).toBe(70));
  it("extracts JSON from surrounding text", () => expect(parseCVJobAnalysis(`Result:\n${valid}\nDone`).overallSummary).toBe("Good potential"));
  it("normalises missing arrays", () => expect(parseCVJobAnalysis('{"overallSummary":"Result"}').missingSkills).toEqual([]));
  it("normalises invalid priorities and categories", () => {
    const result = parseCVJobAnalysis(JSON.stringify({
      overallSummary: "Result",
      cvImprovementSuggestions: [{ recommendation: "Improve", priority: "urgent" }],
      interviewQuestions: [{ question: "Tell me more", category: "unknown" }],
    }));
    expect(result.cvImprovementSuggestions[0].priority).toBe("medium");
    expect(result.interviewQuestions[0].category).toBe("general");
  });
  it("clamps scores", () => {
    const result = parseCVJobAnalysis('{"overallSummary":"Result","atsScore":-4,"jobFitScore":140}');
    expect(result.atsScore).toBe(0);
    expect(result.jobFitScore).toBe(100);
  });
  it("rejects empty and invalid responses", () => {
    expect(() => parseCVJobAnalysis("")).toThrow();
    expect(() => parseCVJobAnalysis("not json")).toThrow();
  });
});
