const steps = [
  "Reading your CV",
  "Comparing job requirements",
  "Checking ATS keywords",
  "Preparing interview questions",
  "Building recommendations",
];

export default function AILoading() {
  return <div className="ai-loading" role="status" aria-live="polite">
    <span className="ai-loading__orb" aria-hidden="true" />
    <div><strong>Building your personalised match analysis</strong>
      <div className="ai-loading__steps">{steps.map((step) => <span key={step}>{step}</span>)}</div>
    </div>
  </div>;
}
