import { MessagesSquare } from "lucide-react";
import AIAnalysisCard from "./AIAnalysisCard";

export default function AIInterviewQuestions({ questions }: { questions: string[] }) {
  return <AIAnalysisCard title="Interview questions" icon={<MessagesSquare size={18} />} className="ai-card--wide">
    <ol className="ai-numbered">{questions.map((item, index) => <li key={`${item}-${index}`}><span>{index + 1}</span>{item}</li>)}</ol>
  </AIAnalysisCard>;
}
