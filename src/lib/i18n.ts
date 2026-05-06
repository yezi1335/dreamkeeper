import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ko from "@/locales/ko.json";
import en from "@/locales/en.json";

const STORAGE_KEY = "dreamkeeper-language";

function getSavedLanguage(): string {
  if (typeof window === "undefined") return "ko";
  return localStorage.getItem(STORAGE_KEY) || "ko";
}

i18n.use(initReactI18next).init({
  resources: {
    ko: { translation: ko },
    en: { translation: en },
  },
  lng: getSavedLanguage(),
  fallbackLng: "ko",
  interpolation: { escapeValue: false },
});

export function setLanguage(lng: string) {
  i18n.changeLanguage(lng);
  localStorage.setItem(STORAGE_KEY, lng);
}

export default i18n;
