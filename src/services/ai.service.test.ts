import { describe, expect, it } from "vitest";
import { openRouterErrorMessage, validateCVJobInput } from "./ai.service";

const validText = "x".repeat(100);

describe("validateCVJobInput", () => {
  it("requires a CV", () => expect(() => validateCVJobInput({ cvText: "", jobDescription: validText })).toThrow("valid CV"));
  it("requires a job description", () => expect(() => validateCVJobInput({ cvText: validText, jobDescription: "" })).toThrow("complete job"));
  it("rejects short inputs", () => {
    expect(() => validateCVJobInput({ cvText: "short", jobDescription: validText })).toThrow();
    expect(() => validateCVJobInput({ cvText: validText, jobDescription: "short" })).toThrow();
  });
  it("rejects inputs over 30,000 characters", () =>
    expect(() => validateCVJobInput({ cvText: "x".repeat(30_001), jobDescription: validText })).toThrow("30,000"));
});

describe("openRouterErrorMessage", () => {
  it.each([401, 402, 404, 429, 500])("maps HTTP %s to a safe message", (status) => {
    expect(openRouterErrorMessage(status)).not.toMatch(/response body|stack|key=/i);
  });
});
