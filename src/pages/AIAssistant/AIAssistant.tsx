import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Eraser, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useJobAnalysis } from "../../hooks/useJobAnalysis";
import { extractCvText } from "../../utils/cvTextExtractor";
import AIError from "../../Components/ai/AIError";
import AILoading from "../../Components/ai/AILoading";
import AIResult from "../../Components/ai/AIResult";
import CVInputCard from "../../Components/ai/CVInputCard";
import "./AIAssistant.scss";

interface FormValues {
  cvText: string;
  jobDescription: string;
}

export default function AIAssistant() {
  const { user } = useAuth();
  const {
    register, handleSubmit, reset, setValue, clearErrors, control,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { cvText: "", jobDescription: "" } });
  const { analysis, isAnalyzing, isSaving, error, analyze, save, clear } = useJobAnalysis();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState("");
  const [saved, setSaved] = useState(false);
  const cvText = useWatch({ control, name: "cvText" });
  const jobDescription = useWatch({ control, name: "jobDescription" });
  const disabled = isAnalyzing || isExtracting;

  const handleFile = async (file: File) => {
    setIsExtracting(true);
    setExtractionError("");
    setSelectedFile(null);
    try {
      const extracted = await extractCvText(file);
      setValue("cvText", extracted, { shouldValidate: true, shouldDirty: true });
      clearErrors("cvText");
      setSelectedFile(file);
    } catch {
      setValue("cvText", "", { shouldValidate: true });
      setExtractionError("We could not read this CV. Please try another file or paste the CV text manually.");
    } finally {
      setIsExtracting(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setExtractionError("");
    setValue("cvText", "", { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = async (values: FormValues) => {
    setSaved(false);
    await analyze({
      cvText: values.cvText.trim(),
      jobDescription: values.jobDescription.trim(),
    }, selectedFile?.name ?? "Pasted CV text");
  };

  const handleSave = async () => {
    if (user && await save(user.uid)) setSaved(true);
  };

  const handleClear = () => {
    reset();
    setSelectedFile(null);
    setExtractionError("");
    clear();
    setSaved(false);
  };

  return <main className="ai-assistant-page">
    <section className="ai-assistant-hero">
      <div className="ai-assistant-kicker"><Sparkles size={14} /> AI CAREER INTELLIGENCE</div>
      <h1>AI CV &amp; <span>Job Match</span></h1>
      <p>Upload your CV and paste a job description to receive a personalised ATS and interview analysis.</p>
    </section>

    <form className="ai-match-form" onSubmit={handleSubmit(onSubmit)}>
      <CVInputCard
        textareaProps={register("cvText", {
          required: "Please upload or paste a valid CV.",
          minLength: { value: 100, message: "Your CV text must contain at least 100 characters." },
          maxLength: { value: 30000, message: "Keep your CV text under 30,000 characters." },
        })}
        characterCount={cvText.length}
        fileName={selectedFile?.name ?? ""}
        isExtracting={isExtracting}
        disabled={disabled}
        extractionError={extractionError}
        onFile={handleFile}
        onRemoveFile={removeFile}
      />
      {errors.cvText && <p className="ai-field-error" role="alert">{errors.cvText.message}</p>}

      <section className="ai-input-card">
        <div className="ai-panel-heading">
          <div><span>02</span><div><h2>Job Description</h2><p>Paste the complete role for an accurate comparison.</p></div></div>
          <small>Required</small>
        </div>
        <div className="ai-textarea-heading"><label htmlFor="jobDescription">Job Description</label><span>{jobDescription.length.toLocaleString()} / 30,000</span></div>
        <textarea
          id="jobDescription"
          placeholder="Paste the responsibilities, requirements, skills and qualifications from the job description…"
          disabled={disabled}
          aria-invalid={Boolean(errors.jobDescription)}
          {...register("jobDescription", {
            required: "Please paste a complete job description.",
            minLength: { value: 100, message: "The job description must contain at least 100 characters." },
            maxLength: { value: 30000, message: "Keep the job description under 30,000 characters." },
          })}
        />
        {errors.jobDescription && <p className="ai-field-error" role="alert">{errors.jobDescription.message}</p>}
      </section>

      <div className="ai-assistant-actions ai-assistant-actions--match">
        <button className="ai-button ai-button--primary" type="submit" disabled={disabled}>
          <Sparkles size={18} />{isAnalyzing ? "Analysing your match…" : "Analyse CV Against Job"}
        </button>
        <button className="ai-button ai-button--ghost" type="button" onClick={handleClear} disabled={disabled}><Eraser size={17} />Clear</button>
        <span>Both your CV and job description are required.</span>
      </div>
    </form>

    <AIError message={error} />
    {isAnalyzing && <AILoading />}
    {analysis && <AIResult analysis={analysis} onSave={handleSave} isSaving={isSaving} saved={saved} />}
  </main>;
}
