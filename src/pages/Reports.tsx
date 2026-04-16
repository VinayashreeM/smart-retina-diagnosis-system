import { useEffect, useState } from "react";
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
import { Download, Eye, Calendar, FileText, X } from "lucide-react";
import { motion } from "framer-motion";

export default function Reports() {
  const { language } = useLanguage();
  const t = translations[language];
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewItem, setViewItem] = useState(null); // item to show in modal
  const API_HISTORY = "http://127.0.0.1:5000/history";
  const API_PDF = "http://127.0.0.1:5000/reports/pdf"; // new endpoint

  useEffect(() => {
    setLoading(true);
    fetch(API_HISTORY)
      .then((r) => r.json())
      .then((data) => {
        // Build nicely formatted report objects
        const processed = (data || []).map((item, index) => {
          // parse confidence (maybe number or string)
          let confidenceNumber = 0;
          if (typeof item.confidence === "number") confidenceNumber = item.confidence;
          else if (typeof item.confidence === "string") {
            // strip percent sign if present
            confidenceNumber = Number(item.confidence.replace("%", ""));
            if (Number.isNaN(confidenceNumber)) confidenceNumber = 0;
          }

          // Risk mapping (disease-first logic)
          // NORMAL => Low, UNKNOWN => Medium, others (CNV, DME, DRUSEN) => High
          let risk = "Low";
          const pred = (item.prediction || "").toUpperCase();
          if (pred === "NORMAL") risk = "Low";
          else if (pred === "UNKNOWN") risk = "Medium";
          else risk = "High";

          // date formatting (safety)
          const dateStr = item.timestamp ? new Date(item.timestamp) : new Date();
          const formattedDate = dateStr.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          });

          return {
            // server doesn't provide stable report id currently; create client-side serial
            id: `RPT-${String(index + 1).padStart(3, "0")}`,
            patient: `Patient #${1234 + index}`,
            disease: pred || "UNKNOWN",
            confidence: `${confidenceNumber}%`,
            confidenceNumber,
            dateISO: item.timestamp,
            dateFormatted: formattedDate,
            risk,
            file: item.original_filename || `upload-${index + 1}`,
            raw: item,
          };
        });

        setReports(processed);
      })
      .catch((err) => console.error("History fetch error:", err))
      .finally(() => setLoading(false));
  }, []);

  // Download PDF using backend endpoint
  const downloadPdf = async (report) => {
  const { jsPDF } = await import("jspdf");

  const pdf = new jsPDF("p", "mm", "a4");

  pdf.setFontSize(18);
  pdf.text(t.pdfTitle, 10, 15);

  pdf.setFontSize(11);
  pdf.text(`${t.pdfGenerated}: ${report.dateFormatted}`, 10, 25);

  pdf.setFontSize(12);
  pdf.text(`${t.patient}: ${report.patient}`, 10, 40);
  pdf.text(`${t.pdfDisease}: ${report.disease}`, 10, 50);
  pdf.text(`${t.pdfConfidence}: ${report.confidence}`, 10, 60);
  pdf.text(`${t.pdfRisk}: ${report.risk}`, 10, 70);
  pdf.text(`${t.filename}: ${report.file}`, 10, 80);

  pdf.save(`${report.id}.pdf`);
};


  if (loading) return <div className="p-6">{t.loadingReports}...</div>;

  return (
    <DashboardLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">{t.reports}</h1>
          <p className="text-muted-foreground">
            {t.reportsSubtitle}
          </p>

        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <CardTitle>{t.allReports}</CardTitle>
            <CardDescription>
               {t.allReportsSubtitle}
            </CardDescription>

          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              {reports.length === 0 && (
                <p className="text-muted-foreground">{t.noReports}.</p>
              )}

              {reports.map((report, index) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  className="p-4 bg-white rounded-lg border border-border hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold">{report.id}</p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              report.risk === "High"
                                ? "bg-destructive/10 text-destructive"
                                : report.risk === "Medium"
                                ? "bg-warning/10 text-warning"
                                : "bg-success/10 text-success"
                            }`}
                          >
                            {report.risk === "High"
                              ? t.highRisk
                              : report.risk === "Medium"
                              ? t.mediumRisk
                              : t.lowRisk}

                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground truncate">
                          {report.patient} • {report.disease} • {report.confidence}
                        </p>

                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Calendar className="h-3 w-3" />
                          {report.dateFormatted}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setViewItem(report)}
                        aria-label={`View ${report.id}`}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        {t.view}

                      </Button>

                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => downloadPdf(report)}
                        aria-label={`Download PDF for ${report.id}`}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        {t.downloadPdf}

                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* VIEW MODAL */}
        {viewItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setViewItem(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg max-w-2xl w-full p-4 shadow-lg"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold">{viewItem.id}</h3>
                  <p className="text-sm text-muted-foreground">
                    {viewItem.patient} • {viewItem.disease} • {viewItem.confidence}
                  </p>
                </div>
                <button
                  className="p-2 rounded-md hover:bg-muted/50"
                  onClick={() => setViewItem(null)}
                  aria-label="Close"
                >
                  <X />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">{t.reportDetails}</p>
                  <div className="mt-2">
                    <div className="text-sm"><strong>{t.id}:</strong> {viewItem.id}</div>
                    <div className="text-sm"><strong>{t.patient}:</strong> {viewItem.patient}</div>
                    <div className="text-sm"><strong>{t.disease}:</strong> {viewItem.disease}</div>
                    <div className="text-sm"><strong>{t.confidence}:</strong> {viewItem.confidence}</div>
                    <div className="text-sm"><strong>{t.risk}:</strong> {viewItem.risk}</div>
                    <div className="text-sm"><strong>{t.date}:</strong> {viewItem.dateFormatted}</div>
                    <div className="text-sm"><strong>{t.filename}:</strong> {viewItem.file}</div>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">{t.rawJson}</p>
                  <pre className="mt-2 p-2 bg-muted/10 rounded text-xs max-h-48 overflow-auto">
                    {JSON.stringify(viewItem.raw, null, 2)}
                  </pre>
                </div>
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" onClick={() => setViewItem(null)}>
                 {t.close}

                </Button>
                <Button onClick={() => downloadPdf(viewItem)}>
                  <Download className="h-4 w-4 mr-2" />{t.downloadPdf}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
