import { describe, expect, it, vi } from "vitest";

vi.mock("pdfjs-dist", () => ({
  GlobalWorkerOptions: {},
  getDocument: vi.fn(),
}));
vi.mock("pdfjs-dist/build/pdf.worker.min.mjs?url", () => ({ default: "worker.js" }));

import { extractCvText, MAX_CV_FILE_SIZE } from "./cvTextExtractor";

describe("extractCvText validation", () => {
  it("rejects unsupported files", async () => {
    const file = { name: "resume.txt", type: "text/plain", size: 6 } as File;
    await expect(extractCvText(file)).rejects.toThrow("PDF or DOCX");
  });

  it("rejects files over 5 MB before extraction", async () => {
    const file = {
      name: "resume.pdf",
      type: "application/pdf",
      size: MAX_CV_FILE_SIZE + 1,
    } as File;
    await expect(extractCvText(file)).rejects.toThrow("5 MB");
  });
});
