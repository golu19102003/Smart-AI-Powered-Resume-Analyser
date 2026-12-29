import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ResumeScore from "@/components/ResumeScore";
import { useToast } from "@/hooks/use-toast";
import { requestAnalysis } from "@/lib/analyze-resume";
import { DOCX_TYPE, PDF_TYPE, readResume } from "@/lib/read-resume";
import { MIN_RESUME_CHARS, type ScoreMap } from "@/lib/resume-analysis";
import { Upload, FileText, Loader2 } from "lucide-react";

interface ResumeUploadProps {
  userId: string;
  onAnalysisComplete?: (analysisResult: any) => void;
}

const ResumeUpload = ({ userId, onAnalysisComplete }: ResumeUploadProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [liveScores, setLiveScores] = useState<ScoreMap>({});
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    // Allow picking the same file again after an analysis.
    e.target.value = "";
    if (!selectedFile) return;

    if (![PDF_TYPE, DOCX_TYPE].includes(selectedFile.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload a PDF or Word (.docx) document. Save older .doc files as .docx first.",
        variant: "destructive",
      });
      return;
    }
    if (selectedFile.size > 10485760) {
      toast({
        title: "File Too Large",
        description: "File size must be less than 10MB",
        variant: "destructive",
      });
      return;
    }
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file || !userId) return;

    setLiveScores({});
    setAnalyzing(true);

    try {
      const text = await readResume(file);
      if (text.length < MIN_RESUME_CHARS) {
        throw new Error("No readable text was found. If this is a scanned resume, upload a text-based PDF or .docx instead.");
      }

      const analysis = await requestAnalysis(text, (key, value) =>
        setLiveScores((prev) => ({ ...prev, [key]: value })),
      );

      const now = new Date().toISOString();
      onAnalysisComplete?.({
        ...analysis,
        id: crypto.randomUUID(),
        resume_id: crypto.randomUUID(),
        created_at: now,
        resumes: { file_name: file.name, upload_date: now },
      });

      toast({
        title: "Analysis Complete!",
        description: "Your resume has been analyzed. Check the results below.",
      });
      setFile(null);
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to analyze resume",
        variant: "destructive",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Upload Resume
        </CardTitle>
        <CardDescription>
          Upload your resume in PDF or Word (.docx) format (max 10MB)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            className="hidden"
            id="resume-upload"
            disabled={analyzing}
          />
          <label
            htmlFor="resume-upload"
            className="cursor-pointer flex flex-col items-center gap-2"
          >
            <Upload className="h-12 w-12 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {file ? file.name : "Click to choose your resume"}
            </p>
          </label>
        </div>

        {file && (
          <Button
            onClick={handleUpload}
            disabled={analyzing}
            className="w-full"
            size="lg"
          >
            {analyzing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload & Analyze
              </>
            )}
          </Button>
        )}

        {analyzing && <ResumeScore scores={liveScores} live />}
      </CardContent>
    </Card>
  );
};

export default ResumeUpload;