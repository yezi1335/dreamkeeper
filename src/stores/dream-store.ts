import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Dream, DreamCard, Adventure } from "@/types";

interface DreamState {
  dreams: Dream[];
  cards: DreamCard[];
  adventures: Adventure[];

  addDream: (dream: Dream) => void;
  updateDream: (id: string, updates: Partial<Dream>) => void;
  deleteDream: (id: string) => void;
  getDream: (id: string) => Dream | undefined;

  addCard: (card: DreamCard) => void;
  getCards: () => DreamCard[];
  getCardsByDreamId: (dreamId: string) => DreamCard[];

  addAdventure: (adventure: Adventure) => void;
  updateAdventure: (id: string, updates: Partial<Adventure>) => void;
  getAdventure: (id: string) => Adventure | undefined;
  getAdventuresByDreamId: (dreamId: string) => Adventure[];
  reset: () => void;
}

// Migration: convert old adventureId (string|null) → adventureIds (string[])
// and add adventureId to DreamCard if missing
function migratePersistedState(persisted: Record<string, unknown>): Record<string, unknown> {
  const state = persisted as {
    dreams?: Array<Record<string, unknown>>;
    cards?: Array<Record<string, unknown>>;
  };

  if (state.dreams) {
    for (const dream of state.dreams) {
      if ("adventureId" in dream && !("adventureIds" in dream)) {
        dream.adventureIds = dream.adventureId ? [dream.adventureId as string] : [];
        delete dream.adventureId;
      }
    }
  }

  if (state.cards) {
    for (const card of state.cards) {
      if (!("adventureId" in card)) {
        card.adventureId = "";
      }
    }
  }

  return persisted;
}

export const useDreamStore = create<DreamState>()(
  persist(
    (set, get) => ({
      dreams: [],
      cards: [],
      adventures: [],

      addDream: (dream) =>
        set((state) => ({ dreams: [dream, ...state.dreams] })),

      updateDream: (id, updates) =>
        set((state) => ({
          dreams: state.dreams.map((d) =>
            d.id === id ? { ...d, ...updates } : d
          ),
        })),

      deleteDream: (id) =>
        set((state) => ({
          dreams: state.dreams.filter((d) => d.id !== id),
          cards: state.cards.filter((c) => c.dreamId !== id),
        })),

      getDream: (id) => get().dreams.find((d) => d.id === id),

      addCard: (card) =>
        set((state) => ({ cards: [card, ...state.cards] })),

      getCards: () => get().cards,

      getCardsByDreamId: (dreamId) =>
        get().cards.filter((c) => c.dreamId === dreamId),

      addAdventure: (adventure) =>
        set((state) => ({ adventures: [adventure, ...state.adventures] })),

      updateAdventure: (id, updates) =>
        set((state) => ({
          adventures: state.adventures.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        })),

      getAdventure: (id) => get().adventures.find((a) => a.id === id),

      getAdventuresByDreamId: (dreamId) =>
        get().adventures.filter((a) => a.dreamId === dreamId),

      reset: () => set({ dreams: [], cards: [], adventures: [] }),
    }),
    {
      name: "dreamkeeper-dreams",
      migrate: (persisted) => {
        return migratePersistedState(persisted as Record<string, unknown>) as unknown as DreamState;
      },
      version: 1,
    }
  )
);
