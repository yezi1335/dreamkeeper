"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Globe, Info, Trash2, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BottomNav } from "@/components/layout/bottom-nav";
import { setLanguage } from "@/lib/i18n";
import { useCharacterStore } from "@/stores/character-store";
import { useDreamStore } from "@/stores/dream-store";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "ko", labelKey: "options.korean", flag: "🇰🇷" },
  { code: "en", labelKey: "options.english", flag: "🇺🇸" },
];

export default function OptionsPage() {
  const { t, i18n } = useTranslation();
  const [currentLang, setCurrentLang] = useState(i18n.language);
  const resetCharacter = useCharacterStore((s) => s.reset);
  const resetDreams = useDreamStore((s) => s.reset);

  function handleLanguageChange(code: string) {
    setCurrentLang(code);
    setLanguage(code);
  }

  function handleReset() {
    if (!confirm(t("options.reset_confirm"))) return;
    resetCharacter();
    resetDreams();
    window.location.href = "/";
  }

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 glass-strong border-b border-white/5 px-4 py-4">
        <h1 className="text-lg font-bold text-center">{t("options.title")}</h1>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Language Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-dream-purple/20 flex items-center justify-center">
              <Globe className="w-5 h-5 text-dream-purple" />
            </div>
            <div>
              <h2 className="font-semibold">{t("options.language")}</h2>
              <p className="text-xs text-muted-foreground">
                {t("options.language_desc")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={cn(
                  "flex items-center justify-between p-4 rounded-xl transition-all",
                  currentLang === lang.code
                    ? "glass-strong ring-2 ring-dream-purple"
                    : "glass hover:bg-white/8"
                )}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{lang.flag}</span>
                  <span className="text-sm font-medium">{t(lang.labelKey)}</span>
                </div>
                {currentLang === lang.code && (
                  <Check className="w-4 h-4 text-dream-purple" />
                )}
              </button>
            ))}
          </div>
        </motion.section>

        {/* App Info Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <Info className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="font-semibold">{t("options.app_info")}</h2>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-muted-foreground">{t("options.version")}</span>
            <span className="text-sm font-mono">1.0.0</span>
          </div>
        </motion.section>

        {/* Reset Section */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="font-semibold">{t("options.reset_title")}</h2>
              <p className="text-xs text-muted-foreground">
                {t("options.reset_desc")}
              </p>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-full py-3 rounded-xl bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors"
          >
            {t("options.reset_button")}
          </button>
        </motion.section>
      </div>

      <BottomNav />
    </div>
  );
}
