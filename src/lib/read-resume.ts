import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export const PDF_TYPE = "application/pdf";
export const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const readPdf = async (data: ArrayBuffer): Promise<string> => {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  const loadingTask = pdfjs.getDocument({ data });
  try {
    const pdf = await loadingTask.promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "")).join(""));
    }
    return pages.join("\n");
  } finally {
    await loadingTask.destroy();
  }
};

const readDocx = async (arrayBuffer: ArrayBuffer): Promise<string> => {
  const { default: mammoth } = await import("mammoth");
  return (await mammoth.extractRawText({ arrayBuffer })).value;
};

/** Extracts the text of a PDF or .docx resume in the browser. */
export const readResume = async (file: File): Promise<string> => {
  const data = await file.arrayBuffer();
  let text: string;
  try {
    text = file.type === PDF_TYPE ? await readPdf(data) : await readDocx(data);
  } catch (error) {
    console.error("Could not read resume file:", error);
    throw new Error("This file could not be opened. It may be damaged or password-protected.");
  }
  return text.replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n\n").trim();
};
