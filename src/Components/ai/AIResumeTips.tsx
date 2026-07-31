import { FileCheck2 } from "lucide-react";
import AIAnalysisCard from "./AIAnalysisCard";

export default function AIResumeTips({ suggestions }: { suggestions: string[] }) {
  return <AIAnalysisCard title="Resume suggestions" icon={<FileCheck2 size={18} />}>
    <ul className="ai-list">{suggestions.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
  </AIAnalysisCard>;
}
