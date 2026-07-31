import "./AIAnalysis.scss";

import type { AIAnalysis as AIAnalysisResult } from "../../types/ai.types";

interface Props {
  analysis: AIAnalysisResult | null;
}

export default function AIAnalysis({
  analysis,
}: Props) {
  if (!analysis) return null;

  return (
    <div className="ai-analysis">

      <h2>
        🤖 AI Career Assistant
      </h2>

      {/* Summary */}

      <section className="card">

        <h3>
          Job Summary
        </h3>

        <p>
          {analysis.summary}
        </p>

      </section>

      {/* Skills */}

      <section className="card">

        <h3>
          Skills Required
        </h3>

        <div className="tags">

          {analysis.skills?.map(
            (skill: string) => (
              <span key={skill}>
                {skill}
              </span>
            )
          )}

        </div>

      </section>

      {/* Keywords */}

      <section className="card">

        <h3>
          ATS Keywords
        </h3>

        <div className="tags">

          {analysis.keywords?.map(
            (item: string) => (
              <span key={item}>
                {item}
              </span>
            )
          )}

        </div>

      </section>

      {/* Missing Skills */}

      <section className="card">

        <h3>
          Missing Skills
        </h3>

        <ul>

          {analysis.missingSkills?.map(
            (item: string) => (
              <li key={item}>
                {item}
              </li>
            )
          )}

        </ul>

      </section>

      {/* Resume */}

      <section className="card">

        <h3>
          Resume Suggestions
        </h3>

        <ul>

          {analysis.resumeSuggestions?.map(
            (item: string) => (
              <li key={item}>
                {item}
              </li>
            )
          )}

        </ul>

      </section>

      {/* Action Plan */}

      <section className="card">

        <h3>
          Next Steps
        </h3>

        <ul>

          {analysis.nextSteps?.map(
            (item: string) => (
              <li key={item}>
                {item}
              </li>
            )
          )}

        </ul>

      </section>

      {/* Interview */}

      <section className="card">

        <h3>
          Interview Questions
        </h3>

        <ol>

          {analysis.interviewQuestions?.map(
            (item: string) => (
              <li key={item}>
                {item}
              </li>
            )
          )}

        </ol>

      </section>

    </div>
  );
}
