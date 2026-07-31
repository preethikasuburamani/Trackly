import { Cpu, KeyRound, Sparkles } from "lucide-react";
import AIAnalysisCard from "./AIAnalysisCard";

interface Props {
  skills: string[];
  preferredSkills: string[];
  technologies: string[];
  keywords: string[];
}

const Tags = ({ items }: { items: string[] }) => (
  <div className="ai-tags">{items.map((item, index) => <span key={`${item}-${index}`}>{item}</span>)}</div>
);

export default function AISkills({ skills, preferredSkills, technologies, keywords }: Props) {
  return <>
    <AIAnalysisCard title="Required skills" icon={<Sparkles size={18} />}><Tags items={skills} /></AIAnalysisCard>
    <AIAnalysisCard title="Preferred skills" icon={<Sparkles size={18} />}><Tags items={preferredSkills} /></AIAnalysisCard>
    <AIAnalysisCard title="Technologies" icon={<Cpu size={18} />}><Tags items={technologies} /></AIAnalysisCard>
    <AIAnalysisCard title="ATS keywords" icon={<KeyRound size={18} />}><Tags items={keywords} /></AIAnalysisCard>
  </>;
}
