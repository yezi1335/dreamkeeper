"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Send, Sparkles, Star, HelpCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDreamStore } from "@/stores/dream-store";
import { useCharacterStore } from "@/stores/character-store";
import { mockAnalyzeDream } from "@/lib/ai/analyze-dream";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function NewDreamPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { addDream, updateDream } = useDreamStore();
  const { addXp } = useCharacterStore();
  const [content, setContent] = useState("");
  const [clarity, setClarity] = useState(3);
  const [isGuideMode, setIsGuideMode] = useState(false);
  const [guideAnswers, setGuideAnswers] = useState<string[]>(["", "", "", ""]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const GUIDE_QUESTIONS = [
    { icon: "📍", question: t("dream_new.guide_q1"), placeholder: t("dream_new.guide_p1") },
    { icon: "👤", question: t("dream_new.guide_q2"), placeholder: t("dream_new.guide_p2") },
    { icon: "💭", question: t("dream_new.guide_q3"), placeholder: t("dream_new.guide_p3") },
    { icon: "🎬", question: t("dream_new.guide_q4"), placeholder: t("dream_new.guide_p4") },
  ];

  const effectiveContent = isGuideMode
    ? guideAnswers.filter(Boolean).join(" ")
    : content;

  const canSubmit = effectiveContent.trim().length >= 10;

  async function handleSubmit() {
    if (!canSubmit) return;
    setIsAnalyzing(true);

    const dreamId = crypto.randomUUID();
    const dream = {
      id: dreamId,
      content: effectiveContent,
      recordedAt: new Date().toISOString(),
      clarityRating: clarity,
      analysis: null,
      adventureIds: [],
    };
    addDream(dream);

    // Simulate AI analysis delay
    await new Promise((r) => setTimeout(r, 1500));

    const analysis = mockAnalyzeDream(effectiveContent, i18n.language);
    updateDream(dreamId, { analysis });

    // Award XP for recording dream
    addXp(20);

    setIsAnalyzing(false);
    router.push(`/dream/${dreamId}`);
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-2xl font-bold">{t("dream_new.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("dream_new.subtitle")}
          </p>
        </motion.div>
      </div>

      <div className="px-4 space-y-4">
        {/* Mode Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setIsGuideMode(false)}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
              !isGuideMode
                ? "glass-strong text-dream-purple"
                : "glass text-muted-foreground"
            }`}
          >
            {t("dream_new.free_mode")}
          </button>
          <button
            onClick={() => setIsGuideMode(true)}
            className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              isGuideMode
                ? "glass-strong text-dream-purple"
                : "glass text-muted-foreground"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {t("dream_new.guide_mode")}
          </button>
        </div>

        {/* Free Mode */}
        {!isGuideMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={t("dream_new.free_placeholder")}
              className="min-h-[200px] bg-white/5 border-white/10 text-base leading-relaxed resize-none"
              maxLength={2000}
              autoFocus
            />
            <div className="flex justify-between mt-1">
              <p className="text-[10px] text-muted-foreground">{t("dream_new.min_chars")}</p>
              <p className="text-[10px] text-muted-foreground">
                {content.length} / 2000
              </p>
            </div>
          </motion.div>
        )}

        {/* Guide Mode */}
        {isGuideMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            {GUIDE_QUESTIONS.map((q, i) => (
              <div key={i} className="glass rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <span>{q.icon}</span>
                  <span className="text-sm font-medium">{q.question}</span>
                </div>
                <Textarea
                  value={guideAnswers[i]}
                  onChange={(e) => {
                    const next = [...guideAnswers];
                    next[i] = e.target.value;
                    setGuideAnswers(next);
                  }}
                  placeholder={q.placeholder}
                  className="min-h-[60px] bg-white/5 border-white/10 text-sm resize-none"
                  maxLength={500}
                />
              </div>
            ))}
          </motion.div>
        )}

        {/* Clarity Rating */}
        <div className="glass rounded-2xl p-4">
          <p className="text-sm font-medium mb-2">{t("dream_new.clarity")}</p>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => setClarity(n)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`w-6 h-6 ${
                    n <= clarity
                      ? "text-dream-gold fill-dream-gold"
                      : "text-white/20"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <Button
          size="lg"
          disabled={!canSubmit || isAnalyzing}
          onClick={handleSubmit}
          className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-14 rounded-2xl text-base"
        >
          {isAnalyzing ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-5 h-5" />
            </motion.div>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              {t("dream_new.submit")}
            </>
          )}
        </Button>
        {isAnalyzing && (
          <p className="text-xs text-center text-dream-purple animate-pulse">
            {t("dream_new.analyzing")}
          </p>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
