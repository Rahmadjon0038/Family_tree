"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import en from "@/messages/en.json";
import uzLatn from "@/messages/uz_latn.json";
import uzCyrl from "@/messages/uz_cyrl.json";

const LANG_STORAGE_KEY = "portfolio-lang";
const DEFAULT_LANG = "uz_latn";

const dictionaries = {
  en,
  uz_latn: uzLatn,
  uz_cyrl: uzCyrl,
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(DEFAULT_LANG);

  useEffect(() => {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && dictionaries[stored]) {
      setLanguage(stored);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  const value = useMemo(() => {
    const t = dictionaries[language] ?? dictionaries[DEFAULT_LANG];
    return {
      language,
      setLanguage,
      t,
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
