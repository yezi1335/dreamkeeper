"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CharacterPreview } from "./character-preview";
import {
  SPECIES_LIST,
  EXPRESSION_LIST,
  HAIR_LIST,
  COLOR_PALETTE,
  PERSONALITY_LIST,
  type Species,
  type Expression,
  type HairStyle,
  type Personality,
  type Character,
  type DreamType,
  getRank,
} from "@/types";
import { cn } from "@/lib/utils";

type Step = "nickname" | "species" | "expression" | "hair" | "color" | "personality";
const STEPS: Step[] = ["nickname", "species", "expression", "hair", "color", "personality"];

interface CharacterCreatorProps {
  onComplete: (character: Character) => void;
}

export function CharacterCreator({ onComplete }: CharacterCreatorProps) {
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState("");
  const [species, setSpecies] = useState<Species>("cat");
  const [expression, setExpression] = useState<Expression>("happy");
  const [hairStyle, setHairStyle] = useState<HairStyle>("short");
  const [color, setColor] = useState(COLOR_PALETTE[0]);
  const [personality, setPersonality] = useState<Personality>("curious");

  const currentStep = STEPS[step];

  const canNext =
    (currentStep === "nickname" && nickname.trim().length >= 2) ||
    currentStep !== "nickname";

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      const dreamAttributes = {} as Record<DreamType, number>;
      (["adventure", "horror", "fantasy", "slice_of_life", "flight", "aquatic", "cosmic", "mystery"] as DreamType[]).forEach(
        (t) => (dreamAttributes[t] = 0)
      );
      onComplete({
        nickname,
        species,
        expression,
        hairStyle,
        color,
        personality,
        level: 1,
        xp: 0,
        rank: getRank(1),
        dreamAttributes,
        titles: [],
        equippedItemIds: [],
      });
    }
  }

  function handleBack() {
    if (step > 0) setStep(step - 1);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Progress bar */}
      <div className="w-full max-w-sm mb-8">
        <div className="flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-all duration-300",
                i <= step ? "bg-dream-purple" : "bg-white/10"
              )}
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {step + 1} / {STEPS.length}
        </p>
      </div>

      {/* Character Preview */}
      <motion.div
        className="mb-8"
        animate={{ scale: [0.98, 1.02, 0.98] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <CharacterPreview
          species={species}
          expression={expression}
          hairStyle={hairStyle}
          color={color}
          size={140}
        />
      </motion.div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-sm"
        >
          {currentStep === "nickname" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center">
                캐릭터의 이름을 지어주세요
              </h2>
              <p className="text-sm text-muted-foreground text-center">
                꿈의 세계에서 불릴 이름이에요
              </p>
              <Input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="2글자 이상 입력"
                className="text-center text-lg bg-white/5 border-white/10"
                maxLength={12}
                autoFocus
              />
            </div>
          )}

          {currentStep === "species" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center">종족을 선택하세요</h2>
              <div className="grid grid-cols-3 gap-3">
                {SPECIES_LIST.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSpecies(s.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-2xl transition-all",
                      species === s.id
                        ? "glass-strong ring-2 ring-dream-purple"
                        : "glass hover:bg-white/8"
                    )}
                  >
                    <span className="text-3xl">{s.emoji}</span>
                    <span className="text-xs font-medium">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === "expression" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center">표정을 선택하세요</h2>
              <div className="grid grid-cols-3 gap-3">
                {EXPRESSION_LIST.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => setExpression(e.id)}
                    className={cn(
                      "p-3 rounded-2xl text-sm font-medium transition-all",
                      expression === e.id
                        ? "glass-strong ring-2 ring-dream-purple"
                        : "glass hover:bg-white/8"
                    )}
                  >
                    {e.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === "hair" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center">
                머리 스타일을 선택하세요
              </h2>
              <div className="grid grid-cols-4 gap-2">
                {HAIR_LIST.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => setHairStyle(h.id)}
                    className={cn(
                      "p-2.5 rounded-xl text-xs font-medium transition-all",
                      hairStyle === h.id
                        ? "glass-strong ring-2 ring-dream-purple"
                        : "glass hover:bg-white/8"
                    )}
                  >
                    {h.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentStep === "color" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center">색상을 선택하세요</h2>
              <div className="grid grid-cols-6 gap-3 justify-items-center">
                {COLOR_PALETTE.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-10 h-10 rounded-full transition-all",
                      color === c
                        ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110"
                        : "hover:scale-105"
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          )}

          {currentStep === "personality" && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-center">성격을 선택하세요</h2>
              <p className="text-xs text-muted-foreground text-center">
                모험의 선택지가 성격에 따라 달라져요
              </p>
              <div className="grid grid-cols-2 gap-3">
                {PERSONALITY_LIST.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setPersonality(p.id)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-2xl transition-all text-left",
                      personality === p.id
                        ? "glass-strong ring-2 ring-dream-purple"
                        : "glass hover:bg-white/8"
                    )}
                  >
                    <span className="text-2xl">{p.icon}</span>
                    <span className="text-sm font-bold">{p.name}</span>
                    <span className="text-[10px] text-muted-foreground text-center leading-tight">
                      {p.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center gap-3 mt-8 w-full max-w-sm">
        {step > 0 && (
          <Button
            variant="ghost"
            size="lg"
            onClick={handleBack}
            className="flex-1"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            이전
          </Button>
        )}
        <Button
          size="lg"
          onClick={handleNext}
          disabled={!canNext}
          className={cn(
            "flex-1 bg-dream-purple hover:bg-dream-purple/80 text-white",
            step === 0 && "w-full"
          )}
        >
          {step === STEPS.length - 1 ? (
            <>
              <Sparkles className="w-4 h-4 mr-1" />
              완성!
            </>
          ) : (
            <>
              다음
              <ChevronRight className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
