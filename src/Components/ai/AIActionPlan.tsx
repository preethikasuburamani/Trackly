import { Route } from "lucide-react";
import AIAnalysisCard from "./AIAnalysisCard";

export default function AIActionPlan({ steps }: { steps: string[] }) {
  return <AIAnalysisCard title="Recommended next steps" icon={<Route size={18} />}>
    <ol className="ai-list ai-list--steps">{steps.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ol>
  </AIAnalysisCard>;
}
