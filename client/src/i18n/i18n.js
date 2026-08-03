import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// ── Translation resources ──────────────────────────────────────────────────
import en   from "./locales/en.json";
import hi   from "./locales/hi.json";
import fr   from "./locales/fr.json";
import de   from "./locales/de.json";
import es   from "./locales/es.json";
import pt   from "./locales/pt.json";
import ar   from "./locales/ar.json";
import zhCN from "./locales/zh-CN.json";
import ja   from "./locales/ja.json";

// ── RTL languages ──────────────────────────────────────────────────────────
export const RTL_LANGS = ["ar"];

// ── Supported language metadata ────────────────────────────────────────────
export const SUPPORTED_LANGS = [
  { code: "en",    label: "English (US)",        native: "English",      flag: "🇺🇸" },
  { code: "hi",    label: "Hindi (हिन्दी)",        native: "हिन्दी",        flag: "🇮🇳" },
  { code: "fr",    label: "French (Français)",    native: "Français",     flag: "🇫🇷" },
  { code: "de",    label: "German (Deutsch)",     native: "Deutsch",      flag: "🇩🇪" },
  { code: "es",    label: "Spanish (Español)",    native: "Español",      flag: "🇪🇸" },
  { code: "pt",    label: "Portuguese",           native: "Português",    flag: "🇧🇷" },
  { code: "ar",    label: "Arabic (العربية)",      native: "العربية",      flag: "🇸🇦", rtl: true },
  { code: "zh-CN", label: "Chinese (Simplified)", native: "中文 简体",     flag: "🇨🇳" },
  { code: "ja",    label: "Japanese (日本語)",     native: "日本語",       flag: "🇯🇵" },
];

// ── Read persisted language ────────────────────────────────────────────────
function getPersistedLang() {
  try {
    const saved = JSON.parse(localStorage.getItem("mediassist_language_region") || "{}");
    return saved.language || "en";
  } catch {
    return "en";
  }
}

// ── Apply RTL direction to DOM ─────────────────────────────────────────────
export function applyDirection(langCode) {
  const isRTL = RTL_LANGS.includes(langCode);
  document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");
  document.documentElement.setAttribute("lang", langCode);
}

// ── Init i18next ───────────────────────────────────────────────────────────
const detectedLang = getPersistedLang();

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en:    { translation: en   },
      hi:    { translation: hi   },
      fr:    { translation: fr   },
      de:    { translation: de   },
      es:    { translation: es   },
      pt:    { translation: pt   },
      ar:    { translation: ar   },
      "zh-CN": { translation: zhCN },
      ja:    { translation: ja   },
    },
    lng: detectedLang,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      // Don't use browser detector — we always read from our localStorage key
      order: [],
    },
  });

// Apply direction on initial load
applyDirection(detectedLang);

export default i18n;
