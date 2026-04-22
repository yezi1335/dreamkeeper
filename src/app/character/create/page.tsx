"use client";

import { useRouter } from "next/navigation";
import { CharacterCreator } from "@/components/character/character-creator";
import { useCharacterStore } from "@/stores/character-store";
import type { Character } from "@/types";

export default function CharacterCreatePage() {
  const router = useRouter();
  const { setCharacter, completeOnboarding } = useCharacterStore();

  function handleComplete(char: Character) {
    setCharacter(char);
    completeOnboarding();
    router.push("/home");
  }

  return <CharacterCreator onComplete={handleComplete} />;
}
