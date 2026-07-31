import { AlertTriangle } from "lucide-react";

export default function AIError({ message }: { message: string }) {
  if (!message) return null;
  return <div className="ai-alert ai-alert--error" role="alert"><AlertTriangle size={19} /><span>{message}</span></div>;
}
