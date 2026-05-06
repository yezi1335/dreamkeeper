// ============================================================
// Dreamkeeper — Core Type Definitions
// ============================================================

// --- Character Types ---

export type Species = "human" | "cat" | "rabbit" | "fox" | "dragon";
export type Expression = "happy" | "calm" | "excited" | "sleepy" | "mysterious" | "brave";
export type HairStyle = "short" | "long" | "curly" | "spiky" | "ponytail" | "braids" | "messy" | "none";
export type Personality = "brave" | "cautious" | "curious" | "emotional";

export const SPECIES_LIST: { id: Species; name: string; emoji: string }[] = [
  { id: "human", name: "사람", emoji: "👤" },
  { id: "cat", name: "고양이", emoji: "🐱" },
  { id: "rabbit", name: "토끼", emoji: "🐰" },
  { id: "fox", name: "여우", emoji: "🦊" },
  { id: "dragon", name: "드래곤", emoji: "🐉" },
];

export const EXPRESSION_LIST: { id: Expression; name: string }[] = [
  { id: "happy", name: "행복" },
  { id: "calm", name: "평온" },
  { id: "excited", name: "신남" },
  { id: "sleepy", name: "졸린" },
  { id: "mysterious", name: "신비" },
  { id: "brave", name: "용감" },
];

export const HAIR_LIST: { id: HairStyle; name: string }[] = [
  { id: "short", name: "짧은 머리" },
  { id: "long", name: "긴 머리" },
  { id: "curly", name: "곱슬 머리" },
  { id: "spiky", name: "뾰족 머리" },
  { id: "ponytail", name: "포니테일" },
  { id: "braids", name: "땋은 머리" },
  { id: "messy", name: "헝클 머리" },
  { id: "none", name: "없음" },
];

export const COLOR_PALETTE = [
  "#A78BFA", "#818CF8", "#6366F1", "#8B5CF6",
  "#F472B6", "#FB7185", "#F59E0B", "#34D399",
  "#22D3EE", "#60A5FA", "#E879F9", "#FBBF24",
];

export const PERSONALITY_LIST: { id: Personality; name: string; desc: string; icon: string }[] = [
  { id: "brave", name: "용감한", desc: "전투와 도전을 두려워하지 않는 성격", icon: "⚔️" },
  { id: "cautious", name: "신중한", desc: "관찰과 분석으로 위험을 피하는 성격", icon: "🔍" },
  { id: "curious", name: "호기심 많은", desc: "탐험과 발견에 열정적인 성격", icon: "✨" },
  { id: "emotional", name: "감성적인", desc: "감정과 교감에 깊이 공감하는 성격", icon: "💜" },
];

export interface Character {
  species: Species;
  expression: Expression;
  hairStyle: HairStyle;
  color: string;
  personality: Personality;
  nickname: string;
  level: number;
  xp: number;
  rank: string;
  dreamAttributes: Record<DreamType, number>;
  titles: string[];
  equippedItemIds: string[];
}

// --- Item Types ---

export type ItemCategory = "accessory" | "artifact" | "fragment";
export type ItemRarity = "common" | "rare" | "legendary";

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  icon: string;
  description: string;
  obtainedAt: string;
  adventureId: string;
}

export const ITEM_CATEGORY_NAMES: Record<ItemCategory, string> = {
  accessory: "장신구",
  artifact: "유물",
  fragment: "파편",
};

export const ITEM_RARITY_COLORS: Record<ItemRarity, string> = {
  common: "#9CA3AF",
  rare: "#60A5FA",
  legendary: "#F59E0B",
};

export const ITEM_RARITY_NAMES: Record<ItemRarity, string> = {
  common: "일반",
  rare: "희귀",
  legendary: "전설",
};

export interface ItemTemplate {
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  icon: string;
  description: string;
}

export const ITEM_POOL: Record<"rare" | "common" | "fragment", ItemTemplate[]> = {
  rare: [
    { name: "별의 목걸이", category: "accessory", rarity: "rare", icon: "⭐", description: "별빛이 깃든 신비로운 목걸이" },
    { name: "달빛 망토", category: "accessory", rarity: "rare", icon: "🌙", description: "은은한 달빛으로 빛나는 망토" },
    { name: "꿈결 귀걸이", category: "accessory", rarity: "rare", icon: "💫", description: "꿈의 파동을 담은 귀걸이" },
    { name: "무지개 팔찌", category: "accessory", rarity: "rare", icon: "🌈", description: "일곱 빛깔로 빛나는 팔찌" },
    { name: "꿈의 결정", category: "artifact", rarity: "rare", icon: "💎", description: "깊은 꿈에서만 발견되는 결정체" },
    { name: "무지개 열쇠", category: "artifact", rarity: "rare", icon: "🔑", description: "어딘가의 문을 열 수 있는 열쇠" },
    { name: "고대의 두루마리", category: "artifact", rarity: "legendary", icon: "📜", description: "잊혀진 언어로 쓰인 두루마리" },
    { name: "시간의 모래시계", category: "artifact", rarity: "legendary", icon: "⏳", description: "시간이 멈춘 듯한 모래시계" },
  ],
  common: [
    { name: "은빛 깃털", category: "accessory", rarity: "common", icon: "🪶", description: "하늘에서 떨어진 은빛 깃털" },
    { name: "별가루 병", category: "accessory", rarity: "common", icon: "✨", description: "별가루가 담긴 작은 유리병" },
    { name: "빛나는 조약돌", category: "artifact", rarity: "common", icon: "🪨", description: "희미하게 빛나는 조약돌" },
    { name: "꿈의 조각", category: "artifact", rarity: "common", icon: "🧩", description: "꿈에서 떨어져 나온 작은 조각" },
  ],
  fragment: [
    { name: "흐린 기억 조각", category: "fragment", rarity: "common", icon: "🌫️", description: "흐릿하게 빛나는 기억의 조각" },
    { name: "부서진 별 파편", category: "fragment", rarity: "common", icon: "💥", description: "부서진 별의 작은 파편" },
    { name: "사라지는 안개", category: "fragment", rarity: "common", icon: "🌁", description: "손에서 스르르 사라지는 안개" },
  ],
};

// --- Dream Types ---

export type DreamType =
  | "adventure"
  | "horror"
  | "fantasy"
  | "slice_of_life"
  | "flight"
  | "aquatic"
  | "cosmic"
  | "mystery";

export const DREAM_TYPES: { id: DreamType; name: string; emoji: string; color: string }[] = [
  { id: "adventure", name: "모험", emoji: "⚔️", color: "#F59E0B" },
  { id: "horror", name: "공포", emoji: "👻", color: "#EF4444" },
  { id: "fantasy", name: "판타지", emoji: "🧙", color: "#A78BFA" },
  { id: "slice_of_life", name: "일상", emoji: "🏠", color: "#34D399" },
  { id: "flight", name: "비행", emoji: "🕊️", color: "#60A5FA" },
  { id: "aquatic", name: "수중", emoji: "🐋", color: "#22D3EE" },
  { id: "cosmic", name: "우주", emoji: "🌌", color: "#818CF8" },
  { id: "mystery", name: "미스터리", emoji: "🔮", color: "#E879F9" },
];

export interface DreamAnalysis {
  keywords: string[];
  emotions: { name: string; intensity: number }[];
  interpretation: string;
  dreamType: DreamType;
  worldSeed: {
    worldType: string;
    elements: string[];
    mood: string;
    conflict: string;
  };
  title: string;
}

export interface Dream {
  id: string;
  content: string;
  recordedAt: string;
  clarityRating: number;
  analysis: DreamAnalysis | null;
  adventureIds: string[];
}

// --- Adventure Types ---

export type AdventureLength = "short" | "normal" | "long";
export type AdventureResult = "success" | "partial" | "fail";

export interface AdventureChoice {
  id: string;
  text: string;
  personality?: Personality;
}

export interface AdventureScene {
  id: number;
  text: string;
  choices: AdventureChoice[];
  isEnding?: boolean;
  result?: AdventureResult;
}

export interface Adventure {
  id: string;
  dreamId: string;
  scenes: AdventureScene[];
  choicesMade: string[];
  currentScene: number;
  result: AdventureResult | null;
  rewards: {
    xp: number;
    items: string[];
    title?: string;
  } | null;
  completedAt: string | null;
}

// --- Dream Card (Codex) ---

export type CardRarity = "common" | "rare" | "legendary";

export interface DreamCard {
  id: string;
  dreamId: string;
  adventureId: string;
  title: string;
  keywords: string[];
  emotionTags: string[];
  dreamType: DreamType;
  rarity: CardRarity;
  adventureResult: AdventureResult;
  backgroundGradient: string;
  createdAt: string;
  isShared: boolean;
}

// --- XP & Level ---

export function getXpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.2, level - 1));
}

export function getRank(level: number): string {
  if (level >= 51) return "꿈의 수호자";
  if (level >= 31) return "꿈 마스터";
  if (level >= 11) return "꿈 탐험가";
  return "꿈 초보자";
}

export function getRankKey(level: number): string {
  if (level >= 51) return "guardian";
  if (level >= 31) return "master";
  if (level >= 11) return "explorer";
  return "beginner";
}

export const RARITY_COLORS: Record<CardRarity, string> = {
  common: "#9CA3AF",
  rare: "#60A5FA",
  legendary: "#F59E0B",
};

export const RARITY_NAMES: Record<CardRarity, string> = {
  common: "일반",
  rare: "희귀",
  legendary: "전설",
};
