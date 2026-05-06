"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Trophy, Star, Gift, Play, Eye, Paintbrush, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useDreamStore } from "@/stores/dream-store";
import { useCharacterStore } from "@/stores/character-store";
import { CharacterPreview } from "@/components/character/character-preview";
import {
  generateInitialScenes,
  getNextSceneId,
  calculateRewards,
} from "@/lib/ai/generate-adventure";
import type { AdventureScene, DreamCard, CardRarity, Item } from "@/types";
import { DREAM_TYPES, ITEM_RARITY_COLORS } from "@/types";

export default function AdventurePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, i18n } = useTranslation();

  const mode = searchParams.get("mode") === "replay" ? "replay" : "play";
  const replayAdventureId = searchParams.get("adventureId");

  const {
    getDream,
    updateDream,
    getAdventure,
    addAdventure,
    addCard,
  } = useDreamStore();
  const { character, addXp, incrementDreamAttribute, addItem } = useCharacterStore();
  const dream = getDream(params.id as string);

  // --- Play mode state ---
  const [scenes, setScenes] = useState<AdventureScene[]>([]);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [choicesMade, setChoicesMade] = useState<string[]>([]);
  const [showRewards, setShowRewards] = useState(false);
  const [rewards, setRewards] = useState<{
    xp: number;
    items: Item[];
    title?: string;
  } | null>(null);
  const [leveledUp, setLeveledUp] = useState(false);
  const [pendingRewards, setPendingRewards] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);

  // --- Image generation state ---
  const [sceneImageUrl, setSceneImageUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  // --- Replay mode state ---
  const [replayScenes, setReplayScenes] = useState<AdventureScene[]>([]);
  const [replayChoices, setReplayChoices] = useState<string[]>([]);
  const [replaySceneIdx, setReplaySceneIdx] = useState(0);
  const [replayFinished, setReplayFinished] = useState(false);
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load replay data
  useEffect(() => {
    if (mode !== "replay" || !replayAdventureId) return;
    const adventure = getAdventure(replayAdventureId);
    if (adventure) {
      setReplayScenes(adventure.scenes);
      setReplayChoices(adventure.choicesMade);
      setReplaySceneIdx(0);
    }
  }, [mode, replayAdventureId, getAdventure]);

  // Load play mode scenes
  useEffect(() => {
    if (mode !== "play") return;
    if (!dream?.analysis || !character) return;
    const generated = generateInitialScenes(dream.analysis, character.personality, i18n.language);
    setScenes(generated);
  }, [mode, dream, character, i18n.language]);

  // --- Shared typing effect ---
  const activeScenes = mode === "replay" ? replayScenes : scenes;
  const activeSceneIdx = mode === "replay" ? replaySceneIdx : currentSceneIdx;

  useEffect(() => {
    if (activeScenes.length === 0) return;
    const scene = activeScenes[activeSceneIdx];
    if (!scene) return;

    setDisplayedText("");
    setIsTyping(true);
    setSceneImageUrl(null);
    setImageError(null);
    setIsGeneratingImage(false);

    let i = 0;
    const text = scene.text;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText(text.slice(0, i + 1));
        i++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [activeSceneIdx, activeScenes]);

  // Scroll to bottom on new text
  useEffect(() => {
    textRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [displayedText]);

  // --- Replay auto-advance ---
  useEffect(() => {
    if (mode !== "replay" || isTyping || replayFinished) return;
    const scene = replayScenes[replaySceneIdx];
    if (!scene) return;

    if (scene.isEnding) {
      setReplayFinished(true);
      return;
    }

    autoAdvanceRef.current = setTimeout(() => {
      setReplaySceneIdx((prev) => prev + 1);
    }, 2000);

    return () => {
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    };
  }, [mode, isTyping, replaySceneIdx, replayScenes, replayFinished]);

  // --- Play mode: show rewards after typing ---
  useEffect(() => {
    if (!pendingRewards || isTyping) return;
    const timer = setTimeout(() => setShowRewards(true), 3000);
    return () => clearTimeout(timer);
  }, [pendingRewards, isTyping]);

  if (!dream?.analysis || !character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">{t("adventure.not_found")}</p>
      </div>
    );
  }

  const analysis = dream.analysis;
  const typeInfo = DREAM_TYPES.find((dt) => dt.id === analysis?.dreamType);
  const currentScene = activeScenes[activeSceneIdx];

  const replayChoiceForScene =
    mode === "replay" ? replayChoices[replaySceneIdx] : null;

  function handleChoice(choiceId: string) {
    if (isTyping || !dream || !analysis || !character) return;
    const newChoices = [...choicesMade, choiceId];
    setChoicesMade(newChoices);

    const nextId = getNextSceneId(
      currentSceneIdx,
      choiceId,
      character.personality
    );
    setCurrentSceneIdx(nextId);

    const nextScene = scenes[nextId];
    if (nextScene?.isEnding && nextScene.result) {
      const adventureId = crypto.randomUUID();
      const rew = calculateRewards(nextScene.result, adventureId, i18n.language);
      setRewards(rew);

      for (const item of rew.items) {
        addItem(item);
      }

      const { leveledUp: didLevelUp } = addXp(rew.xp);
      setLeveledUp(didLevelUp);
      incrementDreamAttribute(analysis.dreamType);
      updateDream(dream.id, {
        adventureIds: [...dream.adventureIds, adventureId],
      });

      const rarity = determineRarity(analysis);
      const card: DreamCard = {
        id: crypto.randomUUID(),
        dreamId: dream.id,
        adventureId,
        title: analysis.title,
        keywords: analysis.keywords,
        emotionTags: analysis.emotions.map((e) => e.name),
        dreamType: analysis.dreamType,
        rarity,
        adventureResult: nextScene.result,
        backgroundGradient: getGradient(analysis.dreamType),
        createdAt: new Date().toISOString(),
        isShared: false,
      };
      addCard(card);
      addAdventure({
        id: adventureId,
        dreamId: dream.id,
        scenes: scenes.slice(0, nextId + 1),
        choicesMade: newChoices,
        currentScene: nextId,
        result: nextScene.result,
        rewards: {
          xp: rew.xp,
          items: rew.items.map((i) => i.name),
          title: rew.title,
        },
        completedAt: new Date().toISOString(),
      });

      setPendingRewards(true);
    }
  }

  function handleSkipTyping() {
    if (!currentScene) return;
    setDisplayedText(currentScene.text);
    setIsTyping(false);
  }

  async function handleGenerateImage() {
    if (isGeneratingImage || !currentScene || !analysis) return;
    setIsGeneratingImage(true);
    setImageError(null);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneText: currentScene.text,
          dreamAnalysis: {
            dreamType: analysis.dreamType,
            worldSeed: analysis.worldSeed,
            keywords: analysis.keywords,
            emotions: analysis.emotions,
          },
          language: i18n.language,
        }),
      });

      if (!res.ok) throw new Error("Failed to generate image");
      const data = await res.json();
      setSceneImageUrl(data.imageUrl);
    } catch {
      setImageError(t("adventure.image_error"));
    } finally {
      setIsGeneratingImage(false);
    }
  }

  const replayProgress =
    replayScenes.length > 0
      ? ((replaySceneIdx + 1) / replayScenes.length) * 100
      : 0;

  return (
    <div className="min-h-screen relative">
      {/* Scene background gradient */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${typeInfo?.color || "#A78BFA"}40 0%, transparent 70%)`,
        }}
      />

      {/* Header */}
      <div className="relative px-4 pt-8 pb-2 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-xs text-muted-foreground"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t("adventure.exit")}
        </button>
        <div className="flex items-center gap-2">
          {mode === "replay" && (
            <Badge className="bg-dream-purple/20 text-dream-purple text-xs">
              <Eye className="w-3 h-3 mr-1" />
              {t("adventure.replay")}
            </Badge>
          )}
          <Badge className="bg-white/10 text-xs">
            {typeInfo?.emoji} {dream.analysis?.worldSeed.worldType}
          </Badge>
        </div>
      </div>

      {/* Character */}
      <div className="relative flex justify-center py-2">
        <CharacterPreview
          species={character.species}
          expression={character.expression}
          hairStyle={character.hairStyle}
          color={character.color}
          size={80}
        />
      </div>

      {/* Scene Image — loading shimmer */}
      {isGeneratingImage && !sceneImageUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative px-4 pb-3"
        >
          <div className="glass rounded-2xl overflow-hidden aspect-square flex items-center justify-center">
            <div className="shimmer absolute inset-0" />
            <div className="relative flex flex-col items-center gap-2">
              <Paintbrush className="w-6 h-6 text-dream-purple animate-pulse" />
              <p className="text-xs text-muted-foreground">
                {t("adventure.generating_image")}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Scene Image — generated result */}
      <AnimatePresence>
        {sceneImageUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative px-4 pb-3"
          >
            <div className="glass rounded-2xl overflow-hidden dream-card-glow">
              <img
                src={sceneImageUrl}
                alt={t("adventure.scene_image_alt")}
                className="w-full aspect-square object-cover rounded-2xl"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Story Text */}
      <div className="relative px-4 pb-4">
        <motion.div
          className="glass rounded-2xl p-5 min-h-[180px]"
          onClick={isTyping ? handleSkipTyping : undefined}
        >
          <div ref={textRef}>
            <p className="text-sm leading-relaxed whitespace-pre-line">
              {displayedText}
              {isTyping && (
                <span className="inline-block w-0.5 h-4 bg-dream-purple ml-0.5 animate-pulse" />
              )}
            </p>
          </div>
          {isTyping && (
            <p className="text-[10px] text-muted-foreground mt-3 text-center">
              {t("adventure.tap_skip")}
            </p>
          )}

          {/* Draw scene button */}
          {!isTyping && !sceneImageUrl && !isGeneratingImage && !currentScene?.isEnding && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 flex justify-center"
            >
              <button
                onClick={handleGenerateImage}
                className="flex items-center gap-1.5 text-xs text-dream-purple hover:text-dream-purple/80 transition-colors"
              >
                <Paintbrush className="w-3.5 h-3.5" />
                {t("adventure.draw_scene")}
              </button>
            </motion.div>
          )}

          {/* Image error */}
          {imageError && (
            <p className="text-[10px] text-destructive mt-2 text-center">
              {imageError}
            </p>
          )}
        </motion.div>
      </div>

      {/* Replay: progress bar */}
      {mode === "replay" && (
        <div className="relative px-4 pb-3">
          <Progress value={replayProgress} className="h-1" />
          <p className="text-[10px] text-muted-foreground text-center mt-1">
            {replaySceneIdx + 1} / {replayScenes.length}
          </p>
        </div>
      )}

      {/* Replay: choices display (read-only) */}
      {mode === "replay" && !isTyping && currentScene && !currentScene.isEnding && (
        <div className="relative px-4 space-y-2">
          {currentScene.choices.map((choice) => (
            <div
              key={choice.id}
              className={`w-full rounded-xl p-4 text-left text-sm ${
                choice.id === replayChoiceForScene
                  ? "glass-strong border border-dream-purple/50 text-dream-purple"
                  : "glass opacity-40"
              }`}
            >
              {choice.id === replayChoiceForScene && (
                <span className="text-dream-purple mr-1">&#10003;</span>
              )}
              {choice.text}
            </div>
          ))}
        </div>
      )}

      {/* Replay: ending screen */}
      {mode === "replay" && replayFinished && !isTyping && (
        <div className="relative px-4 pt-4 space-y-3">
          <div className="glass rounded-2xl p-4 text-center space-y-3">
            <p className="text-sm font-medium text-muted-foreground">
              {t("adventure.replay_ended")}
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1 bg-dream-purple hover:bg-dream-purple/80 text-white rounded-xl"
                onClick={() =>
                  router.push(`/dream/${dream.id}/adventure`)
                }
              >
                <Play className="w-4 h-4 mr-1" />
                {t("adventure.new_adventure")}
              </Button>
              <Button
                variant="ghost"
                className="flex-1 rounded-xl"
                onClick={() => router.push(`/dream/${dream.id}`)}
              >
                {t("adventure.back")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Play mode: choices */}
      {mode === "play" && (
        <div className="relative px-4 space-y-2">
          <AnimatePresence>
            {!isTyping &&
              currentScene?.choices.map((choice, i) => (
                <motion.button
                  key={choice.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => handleChoice(choice.id)}
                  className="w-full glass-strong rounded-xl p-4 text-left text-sm hover:bg-white/10 transition-all active:scale-[0.98]"
                >
                  {choice.text}
                </motion.button>
              ))}
          </AnimatePresence>
        </div>
      )}

      {/* Reward Overlay (play mode only) */}
      <AnimatePresence>
        {showRewards && rewards && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-6"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="glass-strong rounded-3xl p-6 max-w-sm w-full space-y-5"
            >
              <div className="text-center">
                <Trophy className="w-12 h-12 mx-auto text-dream-gold mb-2" />
                <h2 className="text-xl font-bold">{t("adventure.complete_title")}</h2>
              </div>

              <div className="glass rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-dream-gold" />
                  <span className="text-sm">{t("adventure.xp_earned")}</span>
                </div>
                <span className="text-sm font-bold text-dream-gold">
                  {t("adventure.xp_amount", { xp: rewards.xp })}
                </span>
              </div>

              {leveledUp && (
                <div className="text-center">
                  <motion.p
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    className="text-lg font-bold text-dream-purple"
                  >
                    🎉 {t("adventure.level_up")}
                  </motion.p>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">
                  {t("adventure.items_earned")}
                </p>
                {rewards.items.map((item) => (
                  <div
                    key={item.id}
                    className="glass rounded-xl p-3 flex items-center gap-2"
                  >
                    <span className="text-lg">{item.icon}</span>
                    <div className="flex-1">
                      <span className="text-sm">{item.name}</span>
                      <span
                        className="text-[10px] ml-2"
                        style={{ color: ITEM_RARITY_COLORS[item.rarity] }}
                      >
                        {item.category === "accessory" ? t("adventure.equippable") : item.category === "artifact" ? t("adventure.artifact") : t("adventure.fragment")}
                      </span>
                    </div>
                  </div>
                ))}
                {rewards.title && (
                  <div className="glass rounded-xl p-3 flex items-center gap-2">
                    <span className="text-lg">👑</span>
                    <div>
                      <p className="text-xs text-muted-foreground">{t("adventure.new_title")}</p>
                      <p className="text-sm font-bold text-dream-gold">
                        {rewards.title}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="glass rounded-xl p-3 text-center">
                <p className="text-xs text-muted-foreground">
                  {t("adventure.new_card")}
                </p>
              </div>

              <Button
                size="lg"
                className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white rounded-2xl"
                onClick={() => router.push("/home")}
              >
                {t("adventure.go_home")}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function determineRarity(analysis: {
  keywords: string[];
  emotions: { name: string }[];
}): CardRarity {
  const uniqueTypes = new Set(analysis.keywords).size;
  if (uniqueTypes >= 6) return "legendary";
  if (uniqueTypes >= 4) return "rare";
  return "common";
}

function getGradient(dreamType: string): string {
  const gradients: Record<string, string> = {
    aquatic: "linear-gradient(135deg, #0c4a6e 0%, #155e75 50%, #164e63 100%)",
    flight: "linear-gradient(135deg, #1e3a5f 0%, #3b82f6 50%, #60a5fa 100%)",
    cosmic: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 50%, #6366f1 100%)",
    horror: "linear-gradient(135deg, #1c1917 0%, #44403c 50%, #57534e 100%)",
    slice_of_life:
      "linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%)",
    mystery: "linear-gradient(135deg, #4a1d96 0%, #7c3aed 50%, #a78bfa 100%)",
    adventure:
      "linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%)",
    fantasy: "linear-gradient(135deg, #581c87 0%, #9333ea 50%, #c084fc 100%)",
  };
  return gradients[dreamType] || gradients.fantasy;
}
