import { createContext, useContext, useState, useCallback } from "react";
import i18n, { applyDirection, RTL_LANGS, SUPPORTED_LANGS } from "../i18n/i18n";

const LanguageContext = createContext(null);

const LS_KEY = "mediassist_language_region";

function readLangFromStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
    return saved.language || "en";
  } catch {
    return "en";
  }
}

function saveLangToStorage(code) {
  try {
    const existing = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
    localStorage.setItem(LS_KEY, JSON.stringify({ ...existing, language: code }));
  } catch { /* */ }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => readLangFromStorage());

  const setLang = useCallback((code) => {
    // Change i18next language
    i18n.changeLanguage(code);
    // Apply RTL/LTR direction
    applyDirection(code);
    // Persist
    saveLangToStorage(code);
    // Update React state
    setLangState(code);
  }, []);

  const isRTL = RTL_LANGS.includes(lang);
  const currentLangMeta = SUPPORTED_LANGS.find((l) => l.code === lang) || SUPPORTED_LANGS[0];

  return (
    <LanguageContext.Provider value={{ lang, setLang, isRTL, currentLangMeta, SUPPORTED_LANGS }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}

export default LanguageContext;
