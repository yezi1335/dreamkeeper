"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Moon, Sparkles, Sword } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function OnboardingPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [slide, setSlide] = useState(0);

  const SLIDES = [
    {
      icon: Moon,
      title: t("onboarding.slide1_title"),
      description: t("onboarding.slide1_desc"),
      color: "text-dream-purple",
      bg: "bg-dream-purple/10",
    },
    {
      icon: Sparkles,
      title: t("onboarding.slide2_title"),
      description: t("onboarding.slide2_desc"),
      color: "text-dream-blue",
      bg: "bg-dream-blue/10",
    },
    {
      icon: Sword,
      title: t("onboarding.slide3_title"),
      description: t("onboarding.slide3_desc"),
      color: "text-dream-pink",
      bg: "bg-dream-pink/10",
    },
  ];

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
              {t("onboarding.next")}
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={() => router.push("/character/create")}
            >
              {t("onboarding.skip")}
            </Button>
          </>
        ) : (
          <Button
            size="lg"
            className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white h-12 rounded-2xl"
            onClick={() => router.push("/character/create")}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {t("onboarding.create_character")}
          </Button>
        )}
      </div>
    </div>
  );
}
