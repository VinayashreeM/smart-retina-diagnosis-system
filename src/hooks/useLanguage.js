import { useEffect, useState } from "react";
import translations from "@/translations.json";

export function useLanguage() {
  const [language, setLanguage] = useState(localStorage.getItem("language") || "en");

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  return { language, setLanguage, t };
}
