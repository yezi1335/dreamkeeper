"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PenLine, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDreamStore } from "@/stores/dream-store";
import { DREAM_TYPES } from "@/types";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function DreamListPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { dreams, deleteDream } = useDreamStore();

  return (
    <div className="min-h-screen pb-24">
      <div className="px-4 pt-12 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{t("dream_history.title")}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t("dream_history.total", { count: dreams.length })}
            </p>
          </div>
          <Button
            size="sm"
            className="bg-dream-purple hover:bg-dream-purple/80 text-white"
            onClick={() => router.push("/dream/new")}
          >
            <PenLine className="w-4 h-4 mr-1" />
            {t("dream_history.record")}
          </Button>
        </div>
      </div>

      <div className="px-4 space-y-3">
        {dreams.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <p className="text-4xl mb-4">🌙</p>
            <p className="text-muted-foreground text-sm">{t("dream_history.empty_title")}</p>
            <p className="text-muted-foreground text-xs mt-1">
              {t("dream_history.empty_desc")}
            </p>
          </motion.div>
        ) : (
          dreams.map((dream, i) => {
            const typeInfo = DREAM_TYPES.find(
              (dt) => dt.id === dream.analysis?.dreamType
            );
            return (
              <motion.button
                key={dream.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => router.push(`/dream/${dream.id}`)}
                className="w-full glass rounded-2xl p-4 text-left hover:bg-white/6 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg"
                    style={{
                      backgroundColor: typeInfo
                        ? typeInfo.color + "20"
                        : "rgba(255,255,255,0.05)",
                    }}
                  >
                    {typeInfo?.emoji || "💭"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {dream.analysis?.title || t("dream_history.analysis_pending")}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(dream.recordedAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    {dream.analysis && (
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {dream.analysis.keywords.slice(0, 4).map((kw) => (
                          <Badge
                            key={kw}
                            variant="secondary"
                            className="text-[10px] bg-white/5 text-muted-foreground"
                          >
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(t("dream_history.delete_confirm"))) {
                        deleteDream(dream.id);
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              </motion.button>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}
