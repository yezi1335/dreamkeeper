"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, Grid3X3, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { useDreamStore } from "@/stores/dream-store";
import { DREAM_TYPES, RARITY_COLORS, type DreamType, type CardRarity } from "@/types";
import { BottomNav } from "@/components/layout/bottom-nav";

type ViewMode = "grid" | "timeline";

export default function CodexPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { cards } = useDreamStore();
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [filterType, setFilterType] = useState<DreamType | "all">("all");
  const [filterRarity, setFilterRarity] = useState<CardRarity | "all">("all");

  const filtered = cards.filter((c) => {
    if (filterType !== "all" && c.dreamType !== filterType) return false;
    if (filterRarity !== "all" && c.rarity !== filterRarity) return false;
    return true;
  });

  const stats = {
    total: cards.length,
    common: cards.filter((c) => c.rarity === "common").length,
    rare: cards.filter((c) => c.rarity === "rare").length,
    legendary: cards.filter((c) => c.rarity === "legendary").length,
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-2xl font-bold">{t("codex.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t("codex.collected", { count: stats.total })}
        </p>

        {/* Stats */}
        <div className="flex gap-3 mt-4">
          {(["common", "rare", "legendary"] as CardRarity[]).map((r) => (
            <div key={r} className="glass rounded-xl px-3 py-2 flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: RARITY_COLORS[r] }}
              />
              <span className="text-xs">
                {t(`codex.rarity_${r}`)} {stats[r]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 flex items-center gap-2 mb-4">
        {/* View toggle */}
        <div className="flex gap-1 glass rounded-xl p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-lg transition-all ${
              viewMode === "grid" ? "bg-white/10" : ""
            }`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("timeline")}
            className={`p-1.5 rounded-lg transition-all ${
              viewMode === "timeline" ? "bg-white/10" : ""
            }`}
          >
            <Calendar className="w-4 h-4" />
          </button>
        </div>

        {/* Filter: Type */}
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as DreamType | "all")}
          className="glass rounded-xl px-3 py-2 text-xs bg-transparent border-none outline-none"
        >
          <option value="all">{t("codex.all_types")}</option>
          {DREAM_TYPES.map((dt) => (
            <option key={dt.id} value={dt.id}>
              {dt.emoji} {t(`dream_type.${dt.id}`)}
            </option>
          ))}
        </select>

        {/* Filter: Rarity */}
        <select
          value={filterRarity}
          onChange={(e) => setFilterRarity(e.target.value as CardRarity | "all")}
          className="glass rounded-xl px-3 py-2 text-xs bg-transparent border-none outline-none"
        >
          <option value="all">{t("codex.all_rarity")}</option>
          <option value="common">{t("codex.rarity_common")}</option>
          <option value="rare">{t("codex.rarity_rare")}</option>
          <option value="legendary">{t("codex.rarity_legendary")}</option>
        </select>
      </div>

      {/* Cards */}
      <div className="px-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">📚</p>
            <p className="text-sm text-muted-foreground">{t("codex.empty_title")}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {t("codex.empty_desc")}
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((card, i) => {
              const typeInfo = DREAM_TYPES.find((dt) => dt.id === card.dreamType);
              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="relative rounded-2xl overflow-hidden dream-card-glow cursor-pointer hover:scale-[1.02] transition-transform"
                  onClick={() => router.push(`/dream/${card.dreamId}`)}
                >
                  <div
                    className="aspect-[3/4] p-4 flex flex-col justify-between"
                    style={{ background: card.backgroundGradient }}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-2xl">{typeInfo?.emoji}</span>
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{
                          backgroundColor: RARITY_COLORS[card.rarity],
                          boxShadow: `0 0 8px ${RARITY_COLORS[card.rarity]}`,
                        }}
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white leading-tight mb-1">
                        {card.title}
                      </h3>
                      <div className="flex gap-1 flex-wrap">
                        {card.keywords.slice(0, 3).map((kw) => (
                          <span
                            key={kw}
                            className="text-[9px] bg-white/20 text-white/80 px-1.5 py-0.5 rounded-full"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[9px] text-white/60">
                          {new Date(card.createdAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR")}
                        </span>
                        <span
                          className="text-[9px] font-medium"
                          style={{ color: RARITY_COLORS[card.rarity] }}
                        >
                          {t(`item_rarity.${card.rarity}`)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {card.rarity === "legendary" && (
                    <div className="absolute inset-0 shimmer pointer-events-none" />
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((card, i) => {
              const typeInfo = DREAM_TYPES.find((dt) => dt.id === card.dreamType);
              return (
                <motion.button
                  key={card.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => router.push(`/dream/${card.dreamId}`)}
                  className="w-full glass rounded-xl p-3 text-left flex items-center gap-3 hover:bg-white/6 transition-all"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xl"
                    style={{
                      background: card.backgroundGradient,
                    }}
                  >
                    {typeInfo?.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium truncate">{card.title}</p>
                      <div
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: RARITY_COLORS[card.rarity] }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(card.createdAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR")} ·{" "}
                      {card.emotionTags.slice(0, 2).join(", ")}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
