"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PenLine, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDreamStore } from "@/stores/dream-store";
import { DREAM_TYPES } from "@/types";
import { BottomNav } from "@/components/layout/bottom-nav";

export default function DreamListPage() {
  const router = useRouter();
  const { dreams, deleteDream } = useDreamStore();

  return (
    <div className="min-h-screen pb-24">
      <div className="px-4 pt-12 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">꿈 히스토리</h1>
            <p className="text-sm text-muted-foreground mt-1">
              총 {dreams.length}개의 꿈
            </p>
          </div>
          <Button
            size="sm"
            className="bg-dream-purple hover:bg-dream-purple/80 text-white"
            onClick={() => router.push("/dream/new")}
          >
            <PenLine className="w-4 h-4 mr-1" />
            기록하기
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
            <p className="text-muted-foreground text-sm">아직 기록된 꿈이 없어요</p>
            <p className="text-muted-foreground text-xs mt-1">
              첫 번째 꿈을 기록해보세요!
            </p>
          </motion.div>
        ) : (
          dreams.map((dream, i) => {
            const typeInfo = DREAM_TYPES.find(
              (t) => t.id === dream.analysis?.dreamType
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
                      {dream.analysis?.title || "분석 대기 중..."}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(dream.recordedAt).toLocaleDateString("ko-KR", {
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
                      if (confirm("이 꿈을 삭제하시겠어요?")) {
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
