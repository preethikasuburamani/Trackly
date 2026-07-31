import * as mammoth from "mammoth";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const MAX_CV_FILE_SIZE = 5 * 1024 * 1024;
const PDF_TYPES = new Set(["application/pdf"]);
const DOCX_TYPES = new Set([
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export class CVExtractionError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "CVExtractionError";
  }
}

const cleanText = (value: string): string =>
  value.split("\0").join("").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

const ensureReadable = (value: string, message: string): string => {
  const cleaned = cleanText(value);
  if (cleaned.length < 100) throw new CVExtractionError(message);
  return cleaned;
};

export const extractTextFromPdf = async (file: File): Promise<string> => {
  try {
    const document = await getDocument({ data: await file.arrayBuffer() }).promise;
    const pages: string[] = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(content.items
        .map((item) => "str" in item ? item.str : "")
        .join(" "));
    }
    return ensureReadable(
      pages.join("\n"),
      "We could not extract text from this PDF. Please paste the CV text manually.",
    );
  } catch (cause) {
    if (cause instanceof CVExtractionError) throw cause;
    throw new CVExtractionError(
      "We could not extract text from this PDF. Please paste the CV text manually.",
      { cause },
    );
  }
};

export const extractTextFromDocx = async (file: File): Promise<string> => {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return ensureReadable(
      result.value,
      "We could not extract text from this DOCX file. Please paste the CV text manually.",
    );
  } catch (cause) {
    if (cause instanceof CVExtractionError) throw cause;
    throw new CVExtractionError(
      "We could not extract text from this DOCX file. Please paste the CV text manually.",
      { cause },
    );
  }
};

export const extractCvText = async (file: File): Promise<string> => {
  if (file.size > MAX_CV_FILE_SIZE) {
    throw new CVExtractionError("Your CV file must be 5 MB or smaller.");
  }
  const extension = file.name.toLowerCase().split(".").pop();
  if (PDF_TYPES.has(file.type) || extension === "pdf") return extractTextFromPdf(file);
  if (DOCX_TYPES.has(file.type) || extension === "docx") return extractTextFromDocx(file);
  throw new CVExtractionError("Upload a PDF or DOCX file, or paste your CV text manually.");
};
