"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PenLine, BookOpen, Sparkles, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CharacterPreview } from "@/components/character/character-preview";
import { useCharacterStore } from "@/stores/character-store";
import { useDreamStore } from "@/stores/dream-store";
import { getXpForLevel, getRankKey } from "@/types";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function HomePage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { character } = useCharacterStore();
  const { dreams, cards } = useDreamStore();

  if (!character) return null;

  const xpNeeded = getXpForLevel(character.level);
  const xpPercent = Math.min((character.xp / xpNeeded) * 100, 100);

  const today = new Date().toISOString().split("T")[0];
  const todayDream = dreams.find(
    (d) => d.recordedAt.split("T")[0] === today
  );

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-4 pt-12 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-muted-foreground">{t("home.greeting")}</p>
            <h1 className="text-xl font-bold">{character.nickname}</h1>
          </div>
          <div className="glass rounded-xl px-3 py-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-dream-gold" />
            <span className="text-xs font-bold">{t(`rank.${getRankKey(character.level)}`)}</span>
          </div>
        </div>

        {/* Character Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 dream-card-glow"
        >
          <div className="flex items-center gap-6">
            <CharacterPreview
              species={character.species}
              expression={character.expression}
              hairStyle={character.hairStyle}
              color={character.color}
              size={100}
            />
            <div className="flex-1 space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">{t("home.level", { level: character.level })}</p>
                <Progress value={xpPercent} className="h-2 mt-1" />
                <p className="text-[10px] text-muted-foreground mt-1">
                  {character.xp} / {xpNeeded} XP
                </p>
              </div>
              <div className="flex gap-4 text-xs">
                <div>
                  <p className="text-muted-foreground">{t("home.recorded_dreams")}</p>
                  <p className="font-bold text-lg">{dreams.length}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t("home.collected_cards")}</p>
                  <p className="font-bold text-lg">{cards.length}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main CTA */}
      <div className="px-4 space-y-3">
        {!todayDream ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              size="lg"
              className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-14 rounded-2xl text-base"
              onClick={() => router.push("/dream/new")}
            >
              <PenLine className="w-5 h-5 mr-2" />
              {t("home.record_today")}
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-2xl p-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <span className="text-lg">✅</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{t("home.recorded_today")}</p>
                <p className="text-xs text-muted-foreground">
                  {todayDream.analysis ? t("home.analysis_done") : t("home.analysis_pending")}
                </p>
              </div>
              {todayDream.analysis && todayDream.adventureIds.length === 0 && (
                <Button
                  size="sm"
                  className="bg-dream-purple/20 text-dream-purple hover:bg-dream-purple/30"
                  onClick={() => router.push(`/dream/${todayDream.id}`)}
                >
                  {t("home.go_adventure")}
                </Button>
              )}
            </div>
          </motion.div>
        )}

        {/* Quick Links */}
        <div className="grid grid-cols-2 gap-3">
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={() => router.push("/dream")}
            className="glass rounded-2xl p-4 text-left hover:bg-white/6 transition-all"
          >
            <TrendingUp className="w-5 h-5 text-dream-blue mb-2" />
            <p className="text-sm font-medium">{t("home.dream_history")}</p>
            <p className="text-[10px] text-muted-foreground">{t("home.dreams_count", { count: dreams.length })}</p>
          </motion.button>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            onClick={() => router.push("/codex")}
            className="glass rounded-2xl p-4 text-left hover:bg-white/6 transition-all"
          >
            <BookOpen className="w-5 h-5 text-dream-pink mb-2" />
            <p className="text-sm font-medium">{t("home.dream_codex")}</p>
            <p className="text-[10px] text-muted-foreground">{t("home.cards_collected", { count: cards.length })}</p>
          </motion.button>
        </div>

        {/* Recent Dreams */}
        {dreams.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <h2 className="text-sm font-bold mb-3">{t("home.recent_dreams")}</h2>
            <div className="space-y-2">
              {dreams.slice(0, 3).map((dream) => (
                <button
                  key={dream.id}
                  onClick={() => router.push(`/dream/${dream.id}`)}
                  className="w-full glass rounded-xl p-3 text-left hover:bg-white/6 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {dream.analysis?.title || t("home.analysis_pending_short")}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(dream.recordedAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR")}
                        {dream.analysis && (
                          <> · {dream.analysis.keywords.slice(0, 3).join(", ")}</>
                        )}
                      </p>
                    </div>
                    {dream.analysis && (
                      <span className="text-lg ml-2">
                        {dream.analysis.dreamType === "adventure" && "⚔️"}
                        {dream.analysis.dreamType === "horror" && "👻"}
                        {dream.analysis.dreamType === "fantasy" && "🧙"}
                        {dream.analysis.dreamType === "slice_of_life" && "🏠"}
                        {dream.analysis.dreamType === "flight" && "🕊️"}
                        {dream.analysis.dreamType === "aquatic" && "🐋"}
                        {dream.analysis.dreamType === "cosmic" && "🌌"}
                        {dream.analysis.dreamType === "mystery" && "🔮"}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
