"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, Moon, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCharacterStore } from "@/stores/character-store";
import { useEffect } from "react";

export default function LandingPage() {
  const router = useRouter();
  const { hasCompletedOnboarding } = useCharacterStore();

  useEffect(() => {
    if (hasCompletedOnboarding) {
      router.replace("/home");
    }
  }, [hasCompletedOnboarding, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background stars */}
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-white rounded-full"
          style={{
            top: `${10 + (i * 37) % 80}%`,
            left: `${5 + (i * 53) % 90}%`,
            opacity: 0.1 + (i % 5) * 0.1,
            animation: `star-twinkle ${2 + (i % 3)}s ease-in-out ${(i % 4) * 0.5}s infinite`,
          }}
        />
      ))}

      {/* Moon glow */}
      <div className="absolute top-20 right-10 w-32 h-32 rounded-full bg-dream-purple/10 blur-3xl" />
      <div className="absolute bottom-32 left-8 w-24 h-24 rounded-full bg-dream-blue/10 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center gap-6 z-10 max-w-sm"
      >
        {/* Icon */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="relative"
        >
          <div className="w-20 h-20 rounded-3xl bg-dream-purple/20 flex items-center justify-center dream-glow">
            <Moon className="w-10 h-10 text-dream-purple" />
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-5 h-5 text-dream-gold" />
        </motion.div>

        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gradient">
            Dreamkeeper
          </h1>
          <p className="text-lg text-muted-foreground">꿈의 수호자</p>
        </div>

        {/* Description */}
        <div className="text-center space-y-3">
          <p className="text-sm text-muted-foreground leading-relaxed">
            매일 아침, 꿈을 기록하세요.<br />
            AI가 당신의 꿈을 분석하고<br />
            꿈 속 세계로 모험을 떠나게 해줍니다.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 w-full">
          {[
            { icon: "🌙", label: "꿈 기록" },
            { icon: "✨", label: "AI 분석" },
            { icon: "⚔️", label: "모험" },
          ].map((f) => (
            <div key={f.label} className="glass rounded-2xl p-3 text-center">
              <span className="text-xl">{f.icon}</span>
              <p className="text-[10px] text-muted-foreground mt-1">{f.label}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Button
          size="lg"
          className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white text-base h-12 rounded-2xl mt-4"
          onClick={() => router.push("/onboarding")}
        >
          <Star className="w-4 h-4 mr-2" />
          모험 시작하기
        </Button>

        <p className="text-[10px] text-muted-foreground">
          이미 계정이 있으신가요?{" "}
          <button
            className="text-dream-purple underline"
            onClick={() => router.push("/onboarding")}
          >
            로그인
          </button>
        </p>
      </motion.div>
    </div>
  );
}
