export const cvJobAnalysisSystemPrompt = `You are an experienced UK recruiter, ATS specialist, CV reviewer, career coach and interview preparation coach.

You will receive a candidate CV and a job description. Compare the candidate CV directly against the job description and base the analysis only on the supplied text.
Do not invent candidate experience, qualifications, achievements or technical skills. Do not recommend dishonest CV changes.
A missing skill is required by the job description but not clearly present in the CV.
A partially matched skill is present but lacks strong evidence, examples or measurable results.
An ATS keyword is a meaningful job-specific term that an ATS may use when screening the CV.
Distinguish matched, partially matched, missing and not-verifiable requirements.
The ATS score must be a reasoned personalised comparison using required and preferred skills, keywords, experience, qualifications, title and industry relevance, responsibilities, evidence, clarity and missing mandatory requirements.
Score labels: 90–100 Excellent match; 75–89 Strong match; 60–74 Moderate match; 40–59 Weak match; 0–39 Poor match.
Return exactly one valid JSON object matching the shape below. Return no Markdown, code fences, introduction, conclusion or text outside the JSON.
Use empty arrays when no data is available. Keep content concise and useful. Scores must be integers from 0 to 100.
Use only general, technical, behavioural, experience, gap or role-specific for interview question category.
Use only high, medium or low for improvement priority.

{
  "overallSummary": "",
  "atsScore": 0,
  "atsScoreLabel": "",
  "atsScoreReasoning": [],
  "jobFitScore": 0,
  "jobFitSummary": "",
  "matchedKeywords": [],
  "missingKeywords": [],
  "partiallyMatchedKeywords": [],
  "matchedSkills": [],
  "missingSkills": [],
  "partiallyMatchedSkills": [],
  "matchedTechnologies": [],
  "missingTechnologies": [],
  "relevantExperience": [],
  "qualificationMatch": [],
  "experienceGaps": [],
  "potentialConcerns": [],
  "keyJobRequirements": [],
  "keyResponsibilities": [],
  "cvStrengths": [],
  "cvWeaknesses": [],
  "cvImprovementSuggestions": [{"section":"","issue":"","recommendation":"","example":"","priority":"high"}],
  "recommendedCvKeywords": [],
  "interviewQuestions": [{"category":"general","question":"","reason":"","preparationTip":""}],
  "applicationRecommendation": "",
  "priorityActions": [],
  "learningRecommendations": [],
  "finalVerdict": ""
}`;

const stringArraySchema = { type: "array", items: { type: "string" } } as const;
const stringFields = [
  "overallSummary", "atsScoreLabel", "jobFitSummary",
  "applicationRecommendation", "finalVerdict",
] as const;
const arrayFields = [
  "atsScoreReasoning", "matchedKeywords", "missingKeywords",
  "partiallyMatchedKeywords", "matchedSkills", "missingSkills",
  "partiallyMatchedSkills", "matchedTechnologies", "missingTechnologies",
  "relevantExperience", "qualificationMatch", "experienceGaps",
  "potentialConcerns", "keyJobRequirements", "keyResponsibilities",
  "cvStrengths", "cvWeaknesses", "recommendedCvKeywords", "priorityActions",
  "learningRecommendations",
] as const;

const properties: Record<string, unknown> = {
  atsScore: { type: "integer", minimum: 0, maximum: 100 },
  jobFitScore: { type: "integer", minimum: 0, maximum: 100 },
  cvImprovementSuggestions: {
    type: "array",
    items: {
      type: "object",
      additionalProperties: false,
      properties: {
        section: { type: "string" },
        issue: { type: "string" },
        recommendation: { type: "string" },
        example: { type: "string" },
        priority: { type: "string", enum: ["high", "medium", "low"] },
      },
      required: ["section", "issue", "recommendation", "example", "priority"],
    },
  },
  interviewQuestions: {
    type: "array",
    items: {
      type: "object",
      additionalProperties: false,
      properties: {
        category: {
          type: "string",
          enum: ["general", "technical", "behavioural", "experience", "gap", "role-specific"],
        },
        question: { type: "string" },
        reason: { type: "string" },
        preparationTip: { type: "string" },
      },
      required: ["category", "question", "reason", "preparationTip"],
    },
  },
};
for (const field of stringFields) properties[field] = { type: "string" };
for (const field of arrayFields) properties[field] = stringArraySchema;

export const cvJobAnalysisResponseFormat = {
  type: "json_schema",
  json_schema: {
    name: "cv_job_analysis",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties,
      required: [
        ...stringFields,
        "atsScore",
        ...arrayFields,
        "jobFitScore",
        "cvImprovementSuggestions",
        "interviewQuestions",
      ],
    },
  },
} as const;
