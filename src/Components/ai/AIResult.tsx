import {
  BadgeCheck, BookOpen, BriefcaseBusiness, CheckCircle2, Code2,
  FileCheck2, KeyRound, Lightbulb, MessagesSquare, Route, Save,
  ShieldAlert, Sparkles, Target, TrendingUp, TriangleAlert,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { CVJobAnalysis, InterviewQuestionCategory } from "../../types/ai.types";
import { scoreTone } from "../../utils/ai.utils";
import AIAnalysisCard from "./AIAnalysisCard";
import "./AIResult.scss";

interface Props { analysis: CVJobAnalysis; onSave: () => void; isSaving: boolean; saved: boolean; }
const List = ({ items, empty = "No items identified." }: { items: string[]; empty?: string }) =>
  items.length ? <ul className="ai-list">{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
    : <p className="ai-empty">{empty}</p>;
const Tags = ({ items }: { items: string[] }) =>
  items.length ? <div className="ai-tags">{items.map((item, index) => <span key={`${item}-${index}`}>{item}</span>)}</div>
    : <p className="ai-empty">None identified.</p>;

const MatchGroup = ({ title, items, tone }: { title: string; items: string[]; tone: string }) =>
  <div className={`ai-match-group ai-match-group--${tone}`}><h4>{title}</h4><Tags items={items} /></div>;

const questionLabels: Record<InterviewQuestionCategory, string> = {
  general: "General", technical: "Technical", behavioural: "Behavioural",
  experience: "Experience", gap: "CV gaps", "role-specific": "Role-specific",
};
const priorityRank = { high: 0, medium: 1, low: 2 } as const;

const PairedCard = ({ title, icon, first, second }: {
  title: string; icon: ReactNode;
  first: { label: string; items: string[]; tone: string };
  second: { label: string; items: string[]; tone: string };
}) => <AIAnalysisCard title={title} icon={icon}>
  <MatchGroup title={first.label} items={first.items} tone={first.tone} />
  <MatchGroup title={second.label} items={second.items} tone={second.tone} />
</AIAnalysisCard>;

export default function AIResult({ analysis, onSave, isSaving, saved }: Props) {
  const atsTone = scoreTone(analysis.atsScore);
  const fitTone = scoreTone(analysis.jobFitScore);
  const improvements = [...analysis.cvImprovementSuggestions]
    .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
  const groupedQuestions = Object.entries(questionLabels).map(([category, label]) => ({
    category: category as InterviewQuestionCategory,
    label,
    questions: analysis.interviewQuestions.filter((question) => question.category === category),
  })).filter((group) => group.questions.length);

  return <section className="ai-results" aria-labelledby="analysis-title">
    <div className="ai-results__header"><div><span>PERSONALISED CAREER BRIEF</span><h2 id="analysis-title">CV & job match</h2></div>
      <button type="button" onClick={onSave} disabled={isSaving || saved} aria-live="polite"><Save size={17} />{saved ? "Analysis saved" : isSaving ? "Saving…" : "Save analysis"}</button>
    </div>

    <div className="ai-score-grid">
      <AIAnalysisCard title="ATS match score" icon={<Target size={18} />} className="ai-score-card">
        <div className={`ai-score-circle ai-score--${atsTone}`} style={{ "--score": analysis.atsScore } as CSSProperties}><strong>{analysis.atsScore}</strong><span>/100</span></div>
        <div><strong className="ai-score-label">{analysis.atsScoreLabel}</strong><List items={analysis.atsScoreReasoning} /></div>
      </AIAnalysisCard>
      <AIAnalysisCard title="Job fit score" icon={<TrendingUp size={18} />} className="ai-score-card--ats">
        <strong>{analysis.jobFitScore}%</strong><div className="ai-progress"><span className={`ai-score--${fitTone}`} style={{ width: `${analysis.jobFitScore}%` }} /></div><p>{analysis.jobFitSummary}</p>
      </AIAnalysisCard>
    </div>

    <div className="ai-result-grid">
      <AIAnalysisCard title="Overall assessment" icon={<BriefcaseBusiness size={18} />} className="ai-card--wide"><p>{analysis.overallSummary}</p></AIAnalysisCard>
      <AIAnalysisCard title="Keyword analysis" icon={<KeyRound size={18} />} className="ai-card--wide">
        <div className="ai-match-columns"><MatchGroup title="Matched" items={analysis.matchedKeywords} tone="matched" /><MatchGroup title="Partially matched" items={analysis.partiallyMatchedKeywords} tone="partial" /><MatchGroup title="Missing" items={analysis.missingKeywords} tone="missing" /></div>
      </AIAnalysisCard>
      <AIAnalysisCard title="Skills analysis" icon={<Sparkles size={18} />} className="ai-card--wide">
        <div className="ai-match-columns"><MatchGroup title="Matched" items={analysis.matchedSkills} tone="matched" /><MatchGroup title="Partially matched" items={analysis.partiallyMatchedSkills} tone="partial" /><MatchGroup title="Missing" items={analysis.missingSkills} tone="missing" /></div>
      </AIAnalysisCard>
      <PairedCard title="Technology match" icon={<Code2 size={18} />} first={{ label: "Matched", items: analysis.matchedTechnologies, tone: "matched" }} second={{ label: "Missing", items: analysis.missingTechnologies, tone: "missing" }} />
      <PairedCard title="CV evidence" icon={<BadgeCheck size={18} />} first={{ label: "Strengths", items: analysis.cvStrengths, tone: "matched" }} second={{ label: "Weaknesses", items: analysis.cvWeaknesses, tone: "missing" }} />
      <AIAnalysisCard title="Relevant experience" icon={<CheckCircle2 size={18} />}><List items={analysis.relevantExperience} /></AIAnalysisCard>
      <AIAnalysisCard title="Qualification match" icon={<FileCheck2 size={18} />}><List items={analysis.qualificationMatch} /></AIAnalysisCard>
      <AIAnalysisCard title="Job requirements" icon={<BriefcaseBusiness size={18} />}><List items={analysis.keyJobRequirements} /></AIAnalysisCard>
      <AIAnalysisCard title="Key responsibilities" icon={<Route size={18} />}><List items={analysis.keyResponsibilities} /></AIAnalysisCard>
      <AIAnalysisCard title="Gaps and concerns" icon={<ShieldAlert size={18} />} className="ai-card--warning">
        <h4>Experience gaps</h4><List items={analysis.experienceGaps} /><h4>Recruiter concerns / not verifiable</h4><List items={analysis.potentialConcerns} />
      </AIAnalysisCard>
      <AIAnalysisCard title="Recommended CV keywords" icon={<KeyRound size={18} />}><Tags items={analysis.recommendedCvKeywords} /></AIAnalysisCard>

      <AIAnalysisCard title="CV improvement suggestions" icon={<Lightbulb size={18} />} className="ai-card--wide">
        <div className="ai-improvements">{improvements.map((suggestion, index) => <article key={`${suggestion.section}-${index}`}>
          <div><span className={`ai-priority ai-priority--${suggestion.priority}`}>{suggestion.priority}</span><h4>{suggestion.section || "CV section"}</h4></div>
          {suggestion.issue && <p><strong>Issue:</strong> {suggestion.issue}</p>}
          <p><strong>Recommendation:</strong> {suggestion.recommendation}</p>
          {suggestion.example && <blockquote>{suggestion.example}</blockquote>}
        </article>)}</div>
      </AIAnalysisCard>

      <AIAnalysisCard title="Personalised interview questions" icon={<MessagesSquare size={18} />} className="ai-card--wide">
        <div className="ai-question-groups">{groupedQuestions.map((group) => <section key={group.category}><h4>{group.label}</h4>
          {group.questions.map((question, index) => <article key={`${question.question}-${index}`}><strong>{question.question}</strong>{question.reason && <p><b>Why:</b> {question.reason}</p>}{question.preparationTip && <p><b>Prepare:</b> {question.preparationTip}</p>}</article>)}
        </section>)}</div>
      </AIAnalysisCard>
      <AIAnalysisCard title="Priority actions" icon={<Route size={18} />}><List items={analysis.priorityActions} /></AIAnalysisCard>
      <AIAnalysisCard title="Learning recommendations" icon={<BookOpen size={18} />}><List items={analysis.learningRecommendations} /></AIAnalysisCard>
      <AIAnalysisCard title="Application recommendation" icon={<TriangleAlert size={18} />}><p>{analysis.applicationRecommendation}</p></AIAnalysisCard>
      <AIAnalysisCard title="Final verdict" icon={<BadgeCheck size={18} />}><p className="ai-final-verdict">{analysis.finalVerdict}</p></AIAnalysisCard>
    </div>
  </section>;
}
