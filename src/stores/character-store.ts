import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Character,
  DreamType,
  Item,
} from "@/types";
import { getXpForLevel, getRank } from "@/types";

const MAX_EQUIPPED = 3;

interface CharacterState {
  character: Character | null;
  hasCompletedOnboarding: boolean;
  inventory: Item[];

  setCharacter: (char: Character) => void;
  updateCharacter: (updates: Partial<Character>) => void;
  addXp: (amount: number) => { leveledUp: boolean; newLevel: number };
  incrementDreamAttribute: (type: DreamType) => void;
  completeOnboarding: () => void;
  reset: () => void;

  addItem: (item: Item) => void;
  equipItem: (itemId: string) => void;
  unequipItem: (itemId: string) => void;
}

function migrateCharacterState(persisted: Record<string, unknown>): Record<string, unknown> {
  // Migrate equippedItems → equippedItemIds
  const state = persisted as { character?: Record<string, unknown>; inventory?: unknown };
  if (state.character && "equippedItems" in state.character && !("equippedItemIds" in state.character)) {
    state.character.equippedItemIds = state.character.equippedItems || [];
    delete state.character.equippedItems;
  }
  // Ensure inventory array exists
  if (!("inventory" in persisted)) {
    persisted.inventory = [];
  }
  return persisted;
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set, get) => ({
      character: null,
      hasCompletedOnboarding: false,
      inventory: [],

      setCharacter: (char) => set({ character: char }),

      updateCharacter: (updates) =>
        set((state) => ({
          character: state.character
            ? { ...state.character, ...updates }
            : null,
        })),

      addXp: (amount) => {
        const state = get();
        if (!state.character) return { leveledUp: false, newLevel: 0 };

        let newXp = state.character.xp + amount;
        let newLevel = state.character.level;
        let leveledUp = false;

        while (newXp >= getXpForLevel(newLevel)) {
          newXp -= getXpForLevel(newLevel);
          newLevel++;
          leveledUp = true;
        }

        set({
          character: {
            ...state.character,
            xp: newXp,
            level: newLevel,
            rank: getRank(newLevel),
          },
        });

        return { leveledUp, newLevel };
      },

      incrementDreamAttribute: (type) =>
        set((state) => {
          if (!state.character) return state;
          const attrs = { ...state.character.dreamAttributes };
          attrs[type] = (attrs[type] || 0) + 1;
          return { character: { ...state.character, dreamAttributes: attrs } };
        }),

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      reset: () =>
        set({ character: null, hasCompletedOnboarding: false, inventory: [] }),

      addItem: (item) =>
        set((state) => ({ inventory: [item, ...state.inventory] })),

      equipItem: (itemId) =>
        set((state) => {
          if (!state.character) return state;
          const already = state.character.equippedItemIds.includes(itemId);
          if (already || state.character.equippedItemIds.length >= MAX_EQUIPPED) return state;
          // Only accessory items can be equipped
          const item = state.inventory.find((i) => i.id === itemId);
          if (!item || item.category !== "accessory") return state;
          return {
            character: {
              ...state.character,
              equippedItemIds: [...state.character.equippedItemIds, itemId],
            },
          };
        }),

      unequipItem: (itemId) =>
        set((state) => {
          if (!state.character) return state;
          return {
            character: {
              ...state.character,
              equippedItemIds: state.character.equippedItemIds.filter(
                (id) => id !== itemId
              ),
            },
          };
        }),
    }),
    {
      name: "dreamkeeper-character",
      migrate: (persisted) => {
        return migrateCharacterState(persisted as Record<string, unknown>) as unknown as CharacterState;
      },
      version: 1,
    }
  )
);
