"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Swords,
  Sparkles,
  Eye,
  Play,
  Trophy,
  Skull,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useDreamStore } from "@/stores/dream-store";
import { DREAM_TYPES } from "@/types";
import type { Adventure, AdventureResult } from "@/types";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function DreamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { getDream, getAdventuresByDreamId } = useDreamStore();
  const dream = getDream(params.id as string);

  const [activeTab, setActiveTab] = useState<"analysis" | "endings">(
    "analysis"
  );
  const [replayDropdownOpen, setReplayDropdownOpen] = useState(false);

  const RESULT_META: Record<
    AdventureResult,
    { label: string; icon: typeof Trophy; color: string }
  > = {
    success: { label: t("dream_detail.success"), icon: Trophy, color: "text-dream-gold" },
    partial: { label: t("dream_detail.partial"), icon: AlertTriangle, color: "text-yellow-400" },
    fail: { label: t("dream_detail.fail"), icon: Skull, color: "text-red-400" },
  };

  if (!dream) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">{t("dream_detail.not_found")}</p>
      </div>
    );
  }

  const analysis = dream.analysis;
  const typeInfo = DREAM_TYPES.find((dt) => dt.id === analysis?.dreamType);
  const adventures = getAdventuresByDreamId(dream.id);
  const hasMultipleEndings = adventures.length >= 2;
  const latestAdventure = adventures[0];

  function getChoiceSummary(adventure: Adventure): string {
    return adventure.choicesMade
      .map((choiceId) => {
        for (const scene of adventure.scenes) {
          const found = scene.choices.find((c) => c.id === choiceId);
          if (found) return found.text;
        }
        return "";
      })
      .filter(Boolean)
      .map((text) => (text.length > 15 ? text.slice(0, 15) + "..." : text))
      .join(" → ");
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-sm text-muted-foreground mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("dream_detail.back")}
        </button>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-2">
            {typeInfo && <span className="text-2xl">{typeInfo.emoji}</span>}
            <h1 className="text-xl font-bold">
              {analysis?.title || t("dream_detail.analyzing")}
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            {new Date(dream.recordedAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </p>
        </motion.div>
      </div>

      {/* Tabs (show only if multiple endings exist) */}
      {hasMultipleEndings && (
        <div className="px-4 mb-4">
          <div className="glass rounded-xl p-1 flex gap-1">
            <button
              onClick={() => setActiveTab("analysis")}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === "analysis"
                  ? "bg-dream-purple text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("dream_detail.analysis")}
            </button>
            <button
              onClick={() => setActiveTab("endings")}
              className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === "endings"
                  ? "bg-dream-purple text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("dream_detail.ending_collection", { count: adventures.length })}
            </button>
          </div>
        </div>
      )}

      <div className="px-4 space-y-4">
        {/* ====== Analysis Tab ====== */}
        {activeTab === "analysis" && (
          <>
            {/* Dream Content */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl p-4"
            >
              <p className="text-xs text-muted-foreground mb-2 font-medium">
                {t("dream_detail.recorded_content")}
              </p>
              <p className="text-sm leading-relaxed">{dream.content}</p>
            </motion.div>

            {analysis && (
              <>
                {/* Dream Type */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="glass rounded-2xl p-4"
                >
                  <p className="text-xs text-muted-foreground mb-2 font-medium">
                    {t("dream_detail.dream_type")}
                  </p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{
                        backgroundColor: (typeInfo?.color || "#fff") + "20",
                      }}
                    >
                      <span>{typeInfo?.emoji}</span>
                    </div>
                    <span className="text-sm font-medium">
                      {analysis ? t(`dream_type.${analysis.dreamType}`) : ""}
                    </span>
                  </div>
                </motion.div>

                {/* Keywords */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="glass rounded-2xl p-4"
                >
                  <p className="text-xs text-muted-foreground mb-2 font-medium">
                    {t("dream_detail.keywords")}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {analysis.keywords.map((kw) => (
                      <Badge
                        key={kw}
                        className="bg-dream-purple/20 text-dream-purple border-dream-purple/30"
                      >
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </motion.div>

                {/* Emotions */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="glass rounded-2xl p-4"
                >
                  <p className="text-xs text-muted-foreground mb-3 font-medium">
                    {t("dream_detail.emotion_analysis")}
                  </p>
                  <div className="space-y-3">
                    {analysis.emotions.map((em) => (
                      <div key={em.name} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-sm">{em.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {em.intensity}%
                          </span>
                        </div>
                        <Progress value={em.intensity} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Interpretation */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass rounded-2xl p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-dream-purple" />
                    <p className="text-xs text-muted-foreground font-medium">
                      {t("dream_detail.ai_interpretation")}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed">
                    {analysis.interpretation}
                  </p>
                </motion.div>

                {/* Adventure CTA */}
                {dream.adventureIds.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                  >
                    <Button
                      size="lg"
                      className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-14 rounded-2xl text-base"
                      onClick={() =>
                        router.push(`/dream/${dream.id}/adventure`)
                      }
                    >
                      <Swords className="w-5 h-5 mr-2" />
                      {t("dream_detail.enter_dream")}
                    </Button>
                  </motion.div>
                )}

                {dream.adventureIds.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="glass rounded-2xl p-4 space-y-3"
                  >
                    <p className="text-sm font-medium text-green-400 text-center">
                      {t("dream_detail.adventure_complete", { count: adventures.length })}
                    </p>

                    <div className="flex gap-2">
                      {/* Replay button */}
                      <div className="relative flex-1">
                        <Button
                          variant="ghost"
                          className="w-full text-dream-purple border border-dream-purple/30 rounded-xl"
                          onClick={() => {
                            if (adventures.length === 1 && latestAdventure) {
                              router.push(
                                `/dream/${dream.id}/adventure?mode=replay&adventureId=${latestAdventure.id}`
                              );
                            } else {
                              setReplayDropdownOpen(!replayDropdownOpen);
                            }
                          }}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          {t("dream_detail.replay")}
                          {adventures.length > 1 && (
                            <ChevronDown className="w-3 h-3 ml-1" />
                          )}
                        </Button>

                        {replayDropdownOpen && adventures.length > 1 && (
                          <div className="absolute top-full left-0 right-0 mt-1 z-20 glass-strong rounded-xl overflow-hidden">
                            {adventures.map((adv, i) => {
                              const meta = adv.result
                                ? RESULT_META[adv.result]
                                : null;
                              const Icon = meta?.icon || Trophy;
                              return (
                                <button
                                  key={adv.id}
                                  onClick={() => {
                                    setReplayDropdownOpen(false);
                                    router.push(
                                      `/dream/${dream.id}/adventure?mode=replay&adventureId=${adv.id}`
                                    );
                                  }}
                                  className="w-full px-3 py-2.5 text-left hover:bg-white/5 flex items-center gap-2 border-b border-white/5 last:border-0"
                                >
                                  <Icon
                                    className={`w-3.5 h-3.5 ${meta?.color || ""}`}
                                  />
                                  <span className="text-xs">
                                    {t("dream_detail.run_result", { run: adventures.length - i, result: meta?.label || "진행 중" })}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* New adventure button */}
                      <Button
                        className="flex-1 bg-dream-purple hover:bg-dream-purple/80 text-white rounded-xl"
                        onClick={() =>
                          router.push(`/dream/${dream.id}/adventure`)
                        }
                      >
                        <Play className="w-4 h-4 mr-1" />
                        {t("dream_detail.new_adventure")}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </>
        )}

        {/* ====== Endings Tab ====== */}
        {activeTab === "endings" && (
          <div className="space-y-3">
            {adventures.map((adv, i) => {
              const meta = adv.result ? RESULT_META[adv.result] : null;
              const Icon = meta?.icon || Trophy;
              const summary = getChoiceSummary(adv);

              return (
                <motion.div
                  key={adv.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-5 h-5 ${meta?.color || ""}`} />
                      <span className="text-sm font-medium">
                        {t("dream_detail.ending_label", { run: adventures.length - i, result: meta?.label || "진행 중" })}
                      </span>
                    </div>
                    {adv.completedAt && (
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(adv.completedAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    )}
                  </div>

                  {summary && (
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {t("dream_detail.choice_summary", { summary })}
                    </p>
                  )}

                  {adv.rewards && (
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{t("dream_detail.xp_gain", { xp: adv.rewards.xp })}</span>
                      {adv.rewards.items.length > 0 && (
                        <span>
                          {t("dream_detail.item_count", { count: adv.rewards.items.length })}
                        </span>
                      )}
                      {adv.rewards.title && (
                        <Badge className="bg-dream-gold/20 text-dream-gold text-[10px]">
                          {adv.rewards.title}
                        </Badge>
                      )}
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-dream-purple border border-dream-purple/20 rounded-xl"
                    onClick={() =>
                      router.push(
                        `/dream/${dream.id}/adventure?mode=replay&adventureId=${adv.id}`
                      )
                    }
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    {t("dream_detail.replay")}
                  </Button>
                </motion.div>
              );
            })}

            {/* New adventure from endings tab */}
            <Button
              size="lg"
              className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-12 rounded-2xl"
              onClick={() => router.push(`/dream/${dream.id}/adventure`)}
            >
              <Play className="w-4 h-4 mr-2" />
              {t("dream_detail.new_adventure")}
            </Button>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
