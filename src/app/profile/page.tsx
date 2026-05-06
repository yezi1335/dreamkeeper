"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  RotateCcw,
  Star,
  Swords,
  BookOpen,
  Flame,
  Package,
  Pencil,
  Plus,
  Check,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CharacterPreview } from "@/components/character/character-preview";
import { useCharacterStore } from "@/stores/character-store";
import { useDreamStore } from "@/stores/dream-store";
import {
  getXpForLevel,
  getRankKey,
  DREAM_TYPES,
  PERSONALITY_LIST,
  EXPRESSION_LIST,
  HAIR_LIST,
  COLOR_PALETTE,
  ITEM_RARITY_COLORS,
  type DreamType,
  type ItemCategory,
  type Expression,
  type HairStyle,
  type Item,
} from "@/types";
import { BottomNav } from "@/components/layout/bottom-nav";

type ProfileTab = "character" | "inventory" | "edit";

export default function ProfilePage() {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    character,
    inventory,
    reset,
    updateCharacter,
    equipItem,
    unequipItem,
  } = useCharacterStore();
  const { dreams, cards, adventures } = useDreamStore();
  const [activeTab, setActiveTab] = useState<ProfileTab>("character");

  if (!character) return null;

  const tabs: { id: ProfileTab; label: string; icon: typeof Star }[] = [
    { id: "character", label: t("profile.tab_character"), icon: Star },
    { id: "inventory", label: t("profile.tab_inventory"), icon: Package },
    { id: "edit", label: t("profile.tab_edit"), icon: Pencil },
  ];

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">{t("profile.title")}</h1>
          <button
            onClick={() => {
              if (confirm(t("profile.reset_confirm"))) {
                reset();
                localStorage.removeItem("dreamkeeper-dreams");
                router.push("/");
              }
            }}
            className="text-muted-foreground"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Tab bar */}
        <div className="glass rounded-xl p-1 flex gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? "bg-dream-purple text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "character" && (
        <CharacterTab
          character={character}
          dreams={dreams}
          cards={cards}
          adventures={adventures}
          inventory={inventory}
        />
      )}
      {activeTab === "inventory" && (
        <InventoryTab
          character={character}
          inventory={inventory}
          equipItem={equipItem}
          unequipItem={unequipItem}
        />
      )}
      {activeTab === "edit" && (
        <EditTab character={character} updateCharacter={updateCharacter} />
      )}

      <BottomNav />
    </div>
  );
}

// ==============================
// Character Tab
// ==============================
function CharacterTab({
  character,
  dreams,
  cards,
  adventures,
  inventory,
}: {
  character: NonNullable<ReturnType<typeof useCharacterStore.getState>["character"]>;
  dreams: ReturnType<typeof useDreamStore.getState>["dreams"];
  cards: ReturnType<typeof useDreamStore.getState>["cards"];
  adventures: ReturnType<typeof useDreamStore.getState>["adventures"];
  inventory: Item[];
}) {
  const { t } = useTranslation();
  const xpNeeded = getXpForLevel(character.level);
  const xpPercent = Math.min((character.xp / xpNeeded) * 100, 100);
  const personalityInfo = PERSONALITY_LIST.find(
    (p) => p.id === character.personality
  );

  const totalAdventures = adventures.length;
  const successRate =
    totalAdventures > 0
      ? Math.round(
          (adventures.filter((a) => a.result === "success").length /
            totalAdventures) *
            100
        )
      : 0;

  const typeStats = Object.entries(character.dreamAttributes)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a);

  const equippedIcons = character.equippedItemIds
    .map((id) => inventory.find((i) => i.id === id))
    .filter(Boolean) as Item[];

  return (
    <div className="px-4 space-y-4">
      {/* Character Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-3xl p-6 dream-card-glow text-center"
      >
        <CharacterPreview
          species={character.species}
          expression={character.expression}
          hairStyle={character.hairStyle}
          color={character.color}
          size={120}
        />

        <h2 className="text-xl font-bold mt-4">{character.nickname}</h2>

        {equippedIcons.length > 0 && (
          <div className="flex items-center justify-center gap-1 mt-1">
            {equippedIcons.map((item) => (
              <span key={item.id} className="text-lg" title={item.name}>
                {item.icon}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center gap-2 mt-1">
          <Badge className="bg-dream-purple/20 text-dream-purple border-dream-purple/30">
            {t(`rank.${getRankKey(character.level)}`)}
          </Badge>
          <Badge className="bg-white/10 text-muted-foreground">
            {personalityInfo?.icon} {personalityInfo ? t(`personality.${personalityInfo.id}_name`) : ""}
          </Badge>
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">
              {t("profile.level", { level: character.level })}
            </span>
            <span className="text-muted-foreground">
              {t("profile.xp_progress", { xp: character.xp, needed: xpNeeded })}
            </span>
          </div>
          <Progress value={xpPercent} className="h-2" />
        </div>
      </motion.div>

      {/* Stats */}
      <h3 className="text-sm font-bold">{t("profile.activity_stats")}</h3>
      <div className="grid grid-cols-2 gap-3">
        {[
          {
            icon: Star,
            color: "text-dream-gold",
            value: dreams.length,
            label: t("profile.stat_dreams"),
            delay: 0.1,
          },
          {
            icon: Swords,
            color: "text-dream-pink",
            value: totalAdventures,
            label: t("profile.stat_adventures"),
            delay: 0.15,
          },
          {
            icon: BookOpen,
            color: "text-dream-blue",
            value: cards.length,
            label: t("profile.stat_cards"),
            delay: 0.2,
          },
          {
            icon: Flame,
            color: "text-orange-400",
            value: `${successRate}%`,
            label: t("profile.stat_success_rate"),
            delay: 0.25,
          },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: stat.delay }}
            className="glass rounded-2xl p-4"
          >
            <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Dream Type Distribution */}
      {typeStats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-sm font-bold mb-3">{t("profile.dream_type_dist")}</h3>
          <div className="glass rounded-2xl p-4 space-y-3">
            {typeStats.map(([type, count]) => {
              const info = DREAM_TYPES.find((dt) => dt.id === type);
              if (!info) return null;
              const maxCount = Math.max(...typeStats.map(([, c]) => c));
              return (
                <div key={type} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs flex items-center gap-1.5">
                      {info.emoji} {t(`dream_type.${info.id}`)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {count}{t("profile.times")}
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(count / maxCount) * 100}%` }}
                      transition={{ delay: 0.5, duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: info.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Titles */}
      {character.titles.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <h3 className="text-sm font-bold mb-3">{t("profile.earned_titles")}</h3>
          <div className="flex gap-2 flex-wrap">
            {character.titles.map((title) => (
              <Badge
                key={title}
                className="bg-dream-gold/20 text-dream-gold border-dream-gold/30"
              >
                👑 {title}
              </Badge>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ==============================
// Inventory Tab
// ==============================
function InventoryTab({
  character,
  inventory,
  equipItem,
  unequipItem,
}: {
  character: NonNullable<ReturnType<typeof useCharacterStore.getState>["character"]>;
  inventory: Item[];
  equipItem: (id: string) => void;
  unequipItem: (id: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const [filterCategory, setFilterCategory] = useState<ItemCategory | "all">(
    "all"
  );
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  const filtered =
    filterCategory === "all"
      ? inventory
      : inventory.filter((i) => i.category === filterCategory);

  const equippedItems = character.equippedItemIds
    .map((id) => inventory.find((i) => i.id === id))
    .filter(Boolean) as Item[];

  const maxSlots = 3;

  return (
    <div className="px-4 space-y-4">
      {/* Category filter */}
      <div className="flex gap-2">
        {(["all", "accessory", "artifact", "fragment"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filterCategory === cat
                ? "bg-dream-purple text-white"
                : "glass text-muted-foreground hover:text-foreground"
            }`}
          >
            {cat === "all" ? t("profile.filter_all") : t(`item_category.${cat}`)}
          </button>
        ))}
      </div>

      {/* Equipped slots */}
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">
          {t("profile.equipped_count", { count: equippedItems.length, max: maxSlots })}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: maxSlots }).map((_, i) => {
            const item = equippedItems[i];
            return (
              <div
                key={i}
                className={`glass rounded-xl p-3 text-center min-h-[80px] flex flex-col items-center justify-center ${
                  item
                    ? "border border-dream-purple/30"
                    : "border border-dashed border-white/10"
                }`}
              >
                {item ? (
                  <>
                    <span className="text-xl">{item.icon}</span>
                    <p className="text-[10px] mt-1 truncate w-full">
                      {item.name}
                    </p>
                    <button
                      onClick={() => unequipItem(item.id)}
                      className="text-[10px] text-red-400 mt-1"
                    >
                      {t("profile.unequip")}
                    </button>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-muted-foreground/30" />
                    <p className="text-[10px] text-muted-foreground/30 mt-1">
                      {t("profile.empty_slot")}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Item list */}
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">
          {t("profile.inventory_count", { count: filtered.length })}
        </p>

        {filtered.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <p className="text-3xl mb-3">🎒</p>
            <p className="text-sm text-muted-foreground">
              {t("profile.inventory_empty_title")}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {t("profile.inventory_empty_desc")}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((item, i) => {
              const isEquipped = character.equippedItemIds.includes(item.id);
              const isExpanded = expandedItem === item.id;
              const canEquip =
                item.category === "accessory" &&
                !isEquipped &&
                equippedItems.length < maxSlots;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <button
                    onClick={() =>
                      setExpandedItem(isExpanded ? null : item.id)
                    }
                    className={`w-full glass rounded-xl p-3 text-left transition-all ${
                      isEquipped ? "border border-dream-purple/30" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{item.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {item.name}
                          </span>
                          {isEquipped && (
                            <Badge className="bg-dream-purple/20 text-dream-purple text-[9px] px-1.5 py-0">
                              {t("profile.equipped")}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-muted-foreground">
                            {t(`item_category.${item.category}`)}
                          </span>
                          <span
                            className="text-[10px]"
                            style={{
                              color: ITEM_RARITY_COLORS[item.rarity],
                            }}
                          >
                            {t(`item_rarity.${item.rarity}`)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="glass rounded-xl p-3 mt-1 space-y-2"
                    >
                      <p className="text-xs text-muted-foreground">
                        {item.description}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        획득:{" "}
                        {new Date(item.obtainedAt).toLocaleDateString(i18n.language === "en" ? "en-US" : "ko-KR")}
                      </p>
                      {canEquip && (
                        <Button
                          size="sm"
                          className="w-full bg-dream-purple hover:bg-dream-purple/80 text-white rounded-lg text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            equipItem(item.id);
                            setExpandedItem(null);
                          }}
                        >
                          {t("profile.equip")}
                        </Button>
                      )}
                      {isEquipped && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="w-full text-red-400 rounded-lg text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            unequipItem(item.id);
                            setExpandedItem(null);
                          }}
                        >
                          {t("profile.unequip_action")}
                        </Button>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ==============================
// Edit Tab
// ==============================
function EditTab({
  character,
  updateCharacter,
}: {
  character: NonNullable<ReturnType<typeof useCharacterStore.getState>["character"]>;
  updateCharacter: (updates: Partial<typeof character>) => void;
}) {
  const { t } = useTranslation();
  const [nickname, setNickname] = useState(character.nickname);
  const [expression, setExpression] = useState(character.expression);
  const [hairStyle, setHairStyle] = useState(character.hairStyle);
  const [color, setColor] = useState(character.color);
  const [saved, setSaved] = useState(false);

  const hasChanges =
    nickname !== character.nickname ||
    expression !== character.expression ||
    hairStyle !== character.hairStyle ||
    color !== character.color;

  function handleSave() {
    if (nickname.length < 2) return;
    updateCharacter({ nickname, expression, hairStyle, color });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="px-4 space-y-5">
      {/* Live preview */}
      <div className="flex justify-center">
        <motion.div
          key={`${expression}-${hairStyle}-${color}`}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
        >
          <CharacterPreview
            species={character.species}
            expression={expression}
            hairStyle={hairStyle}
            color={color}
            size={120}
          />
        </motion.div>
      </div>

      {/* Nickname */}
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">
          {t("profile.edit_nickname")}
        </p>
        <Input
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          maxLength={10}
          className="glass border-white/10 rounded-xl"
        />
      </div>

      {/* Expression */}
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">{t("profile.edit_expression")}</p>
        <div className="grid grid-cols-3 gap-2">
          {EXPRESSION_LIST.map((exp) => (
            <button
              key={exp.id}
              onClick={() => setExpression(exp.id)}
              className={`glass rounded-xl px-3 py-2 text-xs text-center transition-all ${
                expression === exp.id
                  ? "border border-dream-purple text-dream-purple"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t(`expression.${exp.id}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Hair */}
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">
          {t("profile.edit_hair")}
        </p>
        <div className="grid grid-cols-4 gap-2">
          {HAIR_LIST.map((h) => (
            <button
              key={h.id}
              onClick={() => setHairStyle(h.id)}
              className={`glass rounded-xl px-2 py-2 text-[11px] text-center transition-all ${
                hairStyle === h.id
                  ? "border border-dream-purple text-dream-purple"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t(`hair.${h.id}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">{t("profile.edit_color")}</p>
        <div className="flex gap-2 flex-wrap">
          {COLOR_PALETTE.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full transition-all ${
                color === c
                  ? "ring-2 ring-white ring-offset-2 ring-offset-background scale-110"
                  : "hover:scale-105"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Info: immutable fields */}
      <div className="glass rounded-xl p-3 flex items-start gap-2">
        <span className="text-sm">ℹ️</span>
        <p className="text-xs text-muted-foreground">
          {t("profile.edit_locked_notice")}
        </p>
      </div>

      {/* Save button */}
      <Button
        size="lg"
        className={`w-full rounded-2xl text-white ${
          saved
            ? "bg-green-500 hover:bg-green-500"
            : "bg-dream-purple hover:bg-dream-purple/80"
        }`}
        disabled={!hasChanges || nickname.length < 2}
        onClick={handleSave}
      >
        {saved ? (
          <>
            <Check className="w-4 h-4 mr-2" />
            {t("profile.saved")}
          </>
        ) : (
          t("profile.save_changes")
        )}
      </Button>
    </div>
  );
}
