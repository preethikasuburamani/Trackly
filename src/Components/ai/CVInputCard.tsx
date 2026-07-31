import { CheckCircle2, FileText, Upload, X } from "lucide-react";
import type { DragEvent } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

interface Props {
  textareaProps: UseFormRegisterReturn;
  characterCount: number;
  fileName: string;
  isExtracting: boolean;
  disabled: boolean;
  extractionError: string;
  onFile: (file: File) => void;
  onRemoveFile: () => void;
}

export default function CVInputCard({
  textareaProps,
  characterCount,
  fileName,
  isExtracting,
  disabled,
  extractionError,
  onFile,
  onRemoveFile,
}: Props) {
  const receiveDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && !disabled) onFile(file);
  };

  return <section className="ai-input-card">
    <div className="ai-panel-heading">
      <div><span>01</span><div><h2>CV / Resume</h2><p>Upload your CV or paste its text below.</p></div></div>
      <small>PDF or DOCX · max 5 MB</small>
    </div>

    <label
      className={`cv-dropzone${disabled ? " cv-dropzone--disabled" : ""}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={receiveDrop}
    >
      <Upload size={24} />
      <strong>{isExtracting ? "Reading your CV…" : "Drop a CV here or choose a file"}</strong>
      <span>Text-based PDF or DOCX</span>
      <input
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
          event.target.value = "";
        }}
      />
    </label>

    {fileName && <div className="cv-file-status">
      <FileText size={18} /><div><strong>{fileName}</strong><span><CheckCircle2 size={13} /> CV text extracted successfully.</span></div>
      <button type="button" onClick={onRemoveFile} disabled={disabled} aria-label="Remove uploaded CV"><X size={17} /></button>
    </div>}
    {extractionError && <p className="ai-field-error" role="alert">{extractionError}</p>}

    <div className="ai-textarea-heading"><label htmlFor="cvText">Or paste CV text</label><span>{characterCount.toLocaleString()} / 30,000</span></div>
    <textarea
      id="cvText"
      placeholder="Paste your CV content, including experience, skills, education and achievements…"
      disabled={disabled}
      {...textareaProps}
    />
    <p className="ai-privacy-note">Your CV text is sent to the selected AI provider for analysis. Trackly does not save the full CV text; Save Analysis stores only the result, file name and job description.</p>
  </section>;
}
