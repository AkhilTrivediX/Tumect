"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { AppLanguage, getDictionary, getLanguageLocale, languageStorageKey } from "@/lib/i18n";

type LanguageContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  locale: string;
  copy: ReturnType<typeof getDictionary>;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<AppLanguage>(() => {
    if (typeof window === "undefined") {
      return "en";
    }

    try {
      const stored = window.localStorage.getItem(languageStorageKey);
      if (stored === "en" || stored === "hi") {
        return stored;
      }

      if (window.navigator.language.toLowerCase().startsWith("hi")) {
        return "hi";
      }
    } catch {
      return "en";
    }

    return "en";
  });

  useEffect(() => {
    window.localStorage.setItem(languageStorageKey, language);
    document.documentElement.lang = getLanguageLocale(language);
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      locale: getLanguageLocale(language),
      copy: getDictionary(language),
    }),
    [language],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider.");
  }

  return context;
}
