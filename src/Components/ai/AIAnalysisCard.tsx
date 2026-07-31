import type { ReactNode } from "react";

interface Props {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function AIAnalysisCard({ title, icon, children, className = "" }: Props) {
  return (
    <article className={`ai-card ${className}`.trim()}>
      <header><span aria-hidden="true">{icon}</span><h3>{title}</h3></header>
      {children}
    </article>
  );
}
