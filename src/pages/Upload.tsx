import { useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useLanguage, translations } from "@/context/LanguageContext";


import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Upload as UploadIcon,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Upload() {
  const [gradcamImage, setGradcamImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [prediction, setPrediction] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();
  const { language } = useLanguage();
  const t = translations[language] || translations.en;


  // -------------------------------
  // FILE SELECT HANDLERS
  // -------------------------------
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file (JPG/PNG)",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setPrediction(null);
    setGradcamImage(null);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];

    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setPrediction(null);
      setGradcamImage(null);
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  // -------------------------------
  // BACKEND: PREDICT
  // -------------------------------
  const analyzeImage = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setGradcamImage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const userId = localStorage.getItem("userId");
      formData.append("userId", userId || "");


      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      // ⭐ FIXED: HANDLE INVALID OR NON-RETINA IMAGES
      if (data.prediction === "UNKNOWN") {
        const message = data.message || "Image not recognized";

        setPrediction({
          disease: "UNKNOWN",
          confidence: Number(data.confidence ?? 0),
          risk: "Not Applicable",
          message,
        });

        toast({
          title: "Invalid Image",
          description: message,
          variant: "destructive",
        });

        setIsAnalyzing(false);
        return; // 🔥 IMPORTANT: STOP — do NOT continue
      }

      // ⭐ VALID RETINA CASE
      const result = {
        disease: data.prediction,
        confidence: Number(data.confidence),
        risk:
          data.prediction === "NORMAL"
            ? "Low"
            : data.confidence > 70
            ? "High"
            : "Medium",
      };

      setPrediction(result);

      toast({
        title: "Analysis Complete",
        description: `Detected: ${result.disease} (${result.confidence}%)`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reach backend",
        variant: "destructive",
      });
    }

    setIsAnalyzing(false);
  };

  // -------------------------------
  // BACKEND: GRAD-CAM
  // -------------------------------
  const generateGradCAM = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("http://127.0.0.1:5000/gradcam", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setGradcamImage("http://127.0.0.1:5000/" + data.gradcam_image);
    } catch (error) {
      console.log("GradCAM error:", error);
    }

    setIsAnalyzing(false);
  };

  // -------------------------------
  // PDF GENERATION
  // -------------------------------
  const generatePDF = async () => {
    if (!prediction || !preview) return;

    const { jsPDF } = await import("jspdf");
    const html2canvas = (await import("html2canvas")).default;

    const pdf = new jsPDF("p", "mm", "a4");

    pdf.setFontSize(18);
    pdf.text(t.pdfTitle, 10, 15);

    pdf.setFontSize(12);
    pdf.text(`${t.pdfGenerated}: ...`, 10, 25);

    const imgCanvas = await html2canvas(
      document.querySelector("#image-preview")!
    );
    const imgData = imgCanvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", 10, 40, 80, 80);

    pdf.text(`${t.pdfDisease}: ${prediction.disease}`, 10, 130);
    pdf.text(`${t.pdfConfidence}: ${prediction.confidence}%`, 10, 140);
    pdf.text(`${t.pdfRisk}: ${prediction.risk}`, 10, 150);

    if (prediction.message)
      pdf.text(`${t.pdfMessage}: ${prediction.message}`, 10, 160);

    pdf.save("Retina_Report.pdf");
  };

  // =======================================================================
  // UI RENDERING
  // =======================================================================
  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* ---------------- UPLOAD CARD ---------------- */}
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>{t.selectImage}</CardTitle>
              <CardDescription>{t.uploadHint}</CardDescription>
            </CardHeader>

            <CardContent>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed p-8 rounded-lg text-center hover:border-primary cursor-pointer"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />

                <label htmlFor="file-upload" className="cursor-pointer">
                  <UploadIcon className="h-10 w-10 text-primary mx-auto mb-3" />
                  <p className="font-medium">{t.clickUpload}</p>

                </label>
              </div>

              {/* IMAGE PREVIEW */}
              {preview && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6"
                >
                  <img
                    id="image-preview"
                    src={preview}
                    className="w-full rounded-lg border"
                  />

                  <Button
                    onClick={analyzeImage}
                    disabled={isAnalyzing}
                    variant="gradient"
                    className="w-full mt-4"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="animate-spin h-4 w-4" />
                    ) : (
                      t.analyzeImage

                    )}
                  </Button>

                  <Button
                    onClick={generateGradCAM}
                    disabled={isAnalyzing}
                    variant="outline"
                    className="w-full mt-3"
                  >
                    {t.generateGradcam}

                  </Button>
                </motion.div>
              )}
            </CardContent>
          </Card>

          {/* ---------------- PREDICTION CARD ---------------- */}
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>{t.predictionResults}</CardTitle>

            </CardHeader>

            <CardContent>
              {/* NO RESULT */}
              {!prediction && !isAnalyzing && (
                <p className="text-muted-foreground text-center h-64 flex items-center justify-center">
                  {t.analyzeHint}

                </p>
              )}

              {/* LOADING */}
              {isAnalyzing && (
                <div className="flex flex-col items-center justify-center h-64">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
              )}

              {/* UNKNOWN IMAGE UI */}
              {prediction?.disease === "UNKNOWN" && !isAnalyzing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="p-5 rounded-lg bg-yellow-100 border border-yellow-400">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="text-yellow-600 h-6 w-6" />
                      <h3 className="text-lg font-bold text-yellow-800">
                        Image Not Recognized
                      </h3>
                    </div>

                    <p className="mt-2 text-yellow-700">{prediction.message}</p>

                    <p className="mt-3 font-semibold text-yellow-800">
                      Confidence: {prediction.confidence}%
                    </p>
                  </div>

                  <Button
                    onClick={() => {
                      setPrediction(null);
                      setPreview("");
                      setSelectedFile(null);
                    }}
                    className="w-full mt-4"
                    variant="outline"
                  >
                    Upload Another Image
                  </Button>
                </motion.div>
              )}

              {/* VALID RETINA RESULT */}
              {prediction &&
                prediction.disease !== "UNKNOWN" &&
                !isAnalyzing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    <div
                      className={`p-6 rounded-lg border-2 ${
                        prediction.risk === "High"
                          ? "bg-destructive/10 border-destructive"
                          : prediction.risk === "Medium"
                          ? "bg-warning/10 border-warning"
                          : "bg-success/10 border-success"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-2xl font-bold">
                          {prediction.disease}
                        </h3>

                        {prediction.risk === "High" && (
                          <AlertTriangle className="h-6 w-6 text-destructive" />
                        )}

                        {prediction.risk === "Low" && (
                          <CheckCircle2 className="h-6 w-6 text-success" />
                        )}
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{t.confidence}</span>

                        <span className="text-2xl font-bold">
                          {prediction.confidence}%
                        </span>
                      </div>

                      <div className="w-full bg-background/50 rounded-full h-2 mt-2">
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{ width: `${prediction.confidence}%` }}
                        ></div>
                      </div>
                    </div>

                    {gradcamImage && (
                      <img
                        src={gradcamImage}
                        className="rounded-lg border shadow w-full"
                      />
                    )}

                    <Button
                      variant="outline"
                      onClick={generatePDF}
                      className="w-full"
                    >
                      {t.downloadPdf}

                    </Button>
                  </motion.div>
                )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
