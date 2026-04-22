"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Moon, Sparkles, Sword } from "lucide-react";
import { Button } from "@/components/ui/button";

const SLIDES = [
  {
    icon: Moon,
    title: "꿈을 기록하세요",
    description: "매일 아침, 기억나는 꿈을 자유롭게 적어보세요.\nAI가 당신의 꿈을 분석해드립니다.",
    color: "text-dream-purple",
    bg: "bg-dream-purple/10",
  },
  {
    icon: Sparkles,
    title: "AI가 분석합니다",
    description: "꿈의 키워드, 감정, 유형을 분석하고\n심리학적 해석까지 제공합니다.",
    color: "text-dream-blue",
    bg: "bg-dream-blue/10",
  },
  {
    icon: Sword,
    title: "꿈 속을 모험하세요",
    description: "당신의 꿈이 텍스트 어드벤처가 됩니다.\n캐릭터를 성장시키고 도감을 수집하세요!",
    color: "text-dream-pink",
    bg: "bg-dream-pink/10",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [slide, setSlide] = useState(0);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      {/* Dots */}
      <div className="flex gap-2 mb-12">
        {SLIDES.map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all ${
              i === slide ? "bg-dream-purple w-6" : "bg-white/20"
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={slide}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-6 max-w-sm"
        >
          {/* Icon */}
          <div className={`w-24 h-24 rounded-3xl ${SLIDES[slide].bg} flex items-center justify-center`}>
            {(() => {
              const Icon = SLIDES[slide].icon;
              return <Icon className={`w-12 h-12 ${SLIDES[slide].color}`} />;
            })()}
          </div>

          {/* Text */}
          <div className="text-center space-y-3">
            <h2 className="text-2xl font-bold">{SLIDES[slide].title}</h2>
            <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {SLIDES[slide].description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="mt-12 w-full max-w-sm space-y-3">
        {slide < SLIDES.length - 1 ? (
          <>
            <Button
              size="lg"
              className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-12 rounded-2xl"
              onClick={() => setSlide(slide + 1)}
            >
              다음
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => router.push("/character/create")}
            >
              건너뛰기
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-12 rounded-2xl"
            onClick={() => router.push("/character/create")}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            캐릭터 만들기
          </Button>
        )}
      </div>
    </div>
  );
}
