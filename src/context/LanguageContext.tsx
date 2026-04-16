import { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext<any>(null);

// export const translations = {
//   en: {
//     selectImage: "Select Image",
//     uploadHint: "Upload OCT scan for prediction",
//     clickUpload: "Click to upload or drag & drop",
//     analyzeImage: "Analyze Image",
//     gradcam: "Generate Grad-CAM Heatmap",
//     predictionResults: "Prediction Results",
//     analyzeHint: "Upload and analyze an image to see results",
//     confidence: "Confidence",
//     downloadPdf: "Download PDF Report",
//     dashboard: "Dashboard",
//     dashboardSubtitle: "Monitor retinal disease detection analytics and trends",
//     totalScans: "Total Scans",
//     cnvCases: "CNV Cases",
//     reportsGenerated: "Reports Generated",
//     unknownPredictions: "Unknown Predictions",
//     diseaseDistribution: "Disease Distribution",
//     monthlyTrends: "Monthly Trends",
//     recentUploads: "Recent Uploads",
//     reports: "Reports",
//     reportsSubtitle: "View and download patient diagnostic reports",
//     allReports: "All Reports",
//     allReportsSubtitle: "Complete history of generated diagnostic reports",
//     view: "View",
//     pdf: "PDF",
//     downloadPdf: "Download PDF",
//     close: "Close",
//     loadingReports: "Loading reports...",
//     noReports: "No reports available yet.",
//     lowRisk: "Low Risk",
//     mediumRisk: "Medium Risk",
//     highRisk: "High Risk",
//     reportDetails: "Report Details",
//     rawJson: "Raw JSON",
//     patient: "Patient",
//     disease: "Disease",
//     confidence: "Confidence",
//     risk: "Risk",
//     date: "Date",
//     filename: "Filename",

//   },

//   kn: {
//     selectImage: "ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
//     uploadHint: "ಭವಿಷ್ಯವಾಣಿಗೆ OCT ಸ್ಕ್ಯಾನ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
//     clickUpload: "ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಡ್ರ್ಯಾಗ್ ಮಾಡಿ",
//     analyzeImage: "ಚಿತ್ರ ವಿಶ್ಲೇಷಿಸಿ",
//     gradcam: "ಗ್ರಾಡ್-CAM ಹೀಟ್‌ಮ್ಯಾಪ್",
//     predictionResults: "ಭವಿಷ್ಯವಾಣಿ ಫಲಿತಾಂಶಗಳು",
//     analyzeHint: "ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಲು ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
//     confidence: "ವಿಶ್ವಾಸ ಮಟ್ಟ",
//     downloadPdf: "PDF ವರದಿ ಡೌನ್‌ಲೋಡ್",
//     dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
//     dashboardSubtitle: "ರೆಟಿನಲ್ ರೋಗ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳು",
//     totalScans: "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್‌ಗಳು",
//     cnvCases: "CNV ಪ್ರಕರಣಗಳು",
//     reportsGenerated: "ರಿಪೋರ್ಟ್‌ಗಳು",
//     unknownPredictions: "ಅಪರಿಚಿತ ಫಲಿತಾಂಶಗಳು",
//     diseaseDistribution: "ರೋಗ ವಿತರಣೆ",
//     monthlyTrends: "ಮಾಸಿಕ ಪ್ರವೃತ್ತಿಗಳು",
//     recentUploads: "ಇತ್ತೀಚಿನ ಅಪ್‌ಲೋಡ್‌ಗಳು",
//     reports: "ವರದಿಗಳು",
//     reportsSubtitle: "ರೋಗಿಯ ನಿರ್ಣಯ ವರದಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
//     allReports: "ಎಲ್ಲಾ ವರದಿಗಳು",
//     allReportsSubtitle: "ಸೃಜಿಸಲಾದ ನಿರ್ಣಯ ವರದಿಗಳ ಸಂಪೂರ್ಣ ಇತಿಹಾಸ",
//     view: "ವೀಕ್ಷಿಸಿ",
//     pdf: "PDF",
//     downloadPdf: "PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
//     close: "ಮುಚ್ಚಿ",
//     loadingReports: "ವರದಿಗಳು ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
//     noReports: "ಇನ್ನೂ ಯಾವುದೇ ವರದಿಗಳು ಲಭ್ಯವಿಲ್ಲ",
//     lowRisk: "ಕಡಿಮೆ ಅಪಾಯ",
//     mediumRisk: "ಮಧ್ಯಮ ಅಪಾಯ",
//     highRisk: "ಹೆಚ್ಚಿನ ಅಪಾಯ",
//     reportDetails: "ವರದಿ ವಿವರಗಳು",
//     rawJson: "ಮೂಲ JSON",
//     patient: "ರೋಗಿ",
//     disease: "ರೋಗ",
//     confidence: "ನಂಬಿಕೆ",
//     risk: "ಅಪಾಯ",
//     date: "ದಿನಾಂಕ",
//     filename: "ಫೈಲ್ ಹೆಸರು",

//   },
// };

export const translations = {
  en: {
    // ===== Upload Page =====
    selectImage: "Select Image",
    uploadHint: "Upload OCT scan for prediction",
    clickUpload: "Click to upload or drag & drop",
    analyzeImage: "Analyze Image",
    gradcam: "Generate Grad-CAM Heatmap",
    predictionResults: "Prediction Results",
    analyzeHint: "Upload and analyze an image to see results",
    confidence: "Confidence",
    downloadPdf: "Download PDF Report",

    // ===== Dashboard =====
    dashboard: "Dashboard",
    dashboardSubtitle: "Monitor retinal disease detection analytics and trends",
    totalScans: "Total Scans",
    cnvCases: "CNV Cases",
    reportsGenerated: "Reports Generated",
    unknownPredictions: "Unknown Predictions",
    diseaseDistribution: "Disease Distribution",
    monthlyTrends: "Monthly Trends",
    recentUploads: "Recent Uploads",

    // ===== Reports Page =====
    reports: "Reports",
    reportsSubtitle: "View and download patient diagnostic reports",
    allReports: "All Reports",
    allReportsSubtitle: "Complete history of generated diagnostic reports",
    view: "View",
    pdf: "PDF",
    close: "Close",
    loadingReports: "Loading reports...",
    noReports: "No reports available yet.",

    // ===== Risk Labels =====
    lowRisk: "Low Risk",
    mediumRisk: "Medium Risk",
    highRisk: "High Risk",

    // ===== Report Details =====
    reportDetails: "Report Details",
    rawJson: "Raw JSON",
    patient: "Patient",
    disease: "Disease",
    risk: "Risk",
    date: "Date",
    filename: "Filename",

    // ===== PDF CONTENT (NEW & IMPORTANT) =====
    pdfTitle: "Retina Disease Prediction Report",
    pdfGenerated: "Generated",
    pdfDisease: "Disease",
    pdfConfidence: "Confidence",
    pdfRisk: "Risk",
    pdfMessage: "Message",
  },

  kn: {
    // ===== Upload Page =====
    selectImage: "ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    uploadHint: "ಭವಿಷ್ಯವಾಣಿಗೆ OCT ಸ್ಕ್ಯಾನ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    clickUpload: "ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಡ್ರ್ಯಾಗ್ ಮಾಡಿ",
    analyzeImage: "ಚಿತ್ರ ವಿಶ್ಲೇಷಿಸಿ",
    gradcam: "ಗ್ರಾಡ್-CAM ಹೀಟ್‌ಮ್ಯಾಪ್",
    predictionResults: "ಭವಿಷ್ಯವಾಣಿ ಫಲಿತಾಂಶಗಳು",
    analyzeHint: "ಫಲಿತಾಂಶಗಳನ್ನು ನೋಡಲು ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    confidence: "ನಂಬಿಕೆ",
    downloadPdf: "PDF ವರದಿ ಡೌನ್‌ಲೋಡ್",

    // ===== Dashboard =====
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    dashboardSubtitle: "ರೆಟಿನಲ್ ರೋಗ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಪ್ರವೃತ್ತಿಗಳು",
    totalScans: "ಒಟ್ಟು ಸ್ಕ್ಯಾನ್‌ಗಳು",
    cnvCases: "CNV ಪ್ರಕರಣಗಳು",
    reportsGenerated: "ರಿಪೋರ್ಟ್‌ಗಳು",
    unknownPredictions: "ಅಪರಿಚಿತ ಫಲಿತಾಂಶಗಳು",
    diseaseDistribution: "ರೋಗ ವಿತರಣೆ",
    monthlyTrends: "ಮಾಸಿಕ ಪ್ರವೃತ್ತಿಗಳು",
    recentUploads: "ಇತ್ತೀಚಿನ ಅಪ್‌ಲೋಡ್‌ಗಳು",

    // ===== Reports Page =====
    reports: "ವರದಿಗಳು",
    reportsSubtitle: "ರೋಗಿಯ ನಿರ್ಣಯ ವರದಿಗಳನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    allReports: "ಎಲ್ಲಾ ವರದಿಗಳು",
    allReportsSubtitle: "ಸೃಜಿಸಲಾದ ನಿರ್ಣಯ ವರದಿಗಳ ಸಂಪೂರ್ಣ ಇತಿಹಾಸ",
    view: "ವೀಕ್ಷಿಸಿ",
    pdf: "PDF",
    close: "ಮುಚ್ಚಿ",
    loadingReports: "ವರದಿಗಳು ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    noReports: "ಇನ್ನೂ ಯಾವುದೇ ವರದಿಗಳು ಲಭ್ಯವಿಲ್ಲ",

    // ===== Risk Labels =====
    lowRisk: "ಕಡಿಮೆ ಅಪಾಯ",
    mediumRisk: "ಮಧ್ಯಮ ಅಪಾಯ",
    highRisk: "ಹೆಚ್ಚಿನ ಅಪಾಯ",

    // ===== Report Details =====
    reportDetails: "ವರದಿ ವಿವರಗಳು",
    rawJson: "ಮೂಲ JSON",
    patient: "ರೋಗಿ",
    disease: "ರೋಗ",
    risk: "ಅಪಾಯ",
    date: "ದಿನಾಂಕ",
    filename: "ಫೈಲ್ ಹೆಸರು",

    // ===== PDF CONTENT =====
    pdfTitle: "ರೆಟಿನಾ ರೋಗ ಭವಿಷ್ಯವಾಣಿ ವರದಿ",
    pdfGenerated: "ರಚಿಸಿದ ಸಮಯ",
    pdfDisease: "ರೋಗ",
    pdfConfidence: "ನಂಬಿಕೆ",
    pdfRisk: "ಅಪಾಯ",
    pdfMessage: "ಸಂದೇಶ",
  },
};




export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    fetch("http://127.0.0.1:5000/settings/get")
      .then(res => res.json())
      .then(data => setLanguage(data.language || "en"));
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
