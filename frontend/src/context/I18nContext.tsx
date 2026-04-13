import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import eng from "../i18n/eng.json";
import mm from "../i18n/mm.json";

type LanguageCode = "eng" | "mm";
type TranslationMap = Record<string, unknown>;
type TranslateParams = Record<string, string | number>;

type I18nContextValue = {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  t: (key: string, params?: TranslateParams) => string;
};

const I18N_STORAGE_KEY = "burmese_fund_language";

const dictionaries: Record<LanguageCode, TranslationMap> = {
  eng,
  mm,
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

function isLanguageCode(value: string): value is LanguageCode {
  return value === "eng" || value === "mm";
}

function getTranslationValue(source: TranslationMap, key: string): string | undefined {
  const segments = key.split(".");
  let current: unknown = source;

  for (const segment of segments) {
    if (typeof current !== "object" || current === null || !(segment in current)) {
      return undefined;
    }

    current = (current as Record<string, unknown>)[segment];
  }

  return typeof current === "string" ? current : undefined;
}

function interpolate(template: string, params?: TranslateParams): string {
  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (_, token: string) => {
    const value = params[token];
    return value === undefined ? `{${token}}` : String(value);
  });
}

function readInitialLanguage(): LanguageCode {
  if (typeof window === "undefined") {
    return "eng";
  }

  const saved = window.localStorage.getItem(I18N_STORAGE_KEY);
  return saved && isLanguageCode(saved) ? saved : "eng";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>(readInitialLanguage);

  useEffect(() => {
    window.localStorage.setItem(I18N_STORAGE_KEY, language);
    document.documentElement.lang = language === "mm" ? "my" : "en";
  }, [language]);

  const t = useCallback(
    (key: string, params?: TranslateParams) => {
      const translation =
        getTranslationValue(dictionaries[language], key) ?? getTranslationValue(dictionaries.eng, key) ?? key;
      return interpolate(translation, params);
    },
    [language]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }

  return context;
}
