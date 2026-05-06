import type { DreamAnalysis, DreamType } from "@/types";
import { DREAM_KEYWORDS, CATEGORY_WEIGHTS } from "./dream-keywords";

// Mock AI dream analysis for prototype
// In production, this calls Claude API via /api/analyze route
export function mockAnalyzeDream(content: string, language: string = "ko"): DreamAnalysis {
  const text = content.toLowerCase();

  // Weighted keyword scoring using external dictionary
  const typeScores: Record<DreamType, number> = {
    aquatic: 0, flight: 0, cosmic: 0, horror: 0,
    slice_of_life: 0, mystery: 0, adventure: 0, fantasy: 0,
  };

  for (const { type, category, pattern } of DREAM_KEYWORDS) {
    const matches = text.match(new RegExp(pattern, "g"));
    if (matches) {
      typeScores[type] += matches.length * CATEGORY_WEIGHTS[category];
    }
  }

  const maxScore = Math.max(...Object.values(typeScores));
  let dreamType: DreamType = "fantasy"; // default
  if (maxScore > 0) {
    dreamType = (Object.entries(typeScores) as [DreamType, number][])
      .filter(([, score]) => score === maxScore)[0][0];
  }

  // Extract pseudo-keywords
  const allWords = content.replace(/[^가-힣a-zA-Z\s]/g, "").split(/\s+/).filter(w => w.length >= 2);
  const uniqueWords = [...new Set(allWords)];
  const keywords = uniqueWords.slice(0, Math.min(7, Math.max(3, uniqueWords.length)));

  // Dream type-aware emotion analysis
  // Each type has primary emotions (high intensity) and secondary emotions (lower intensity)
  const typeEmotionsKo: Record<DreamType, { primary: string[]; secondary: string[] }> = {
    horror: {
      primary: ["공포", "불안", "긴장감"],
      secondary: ["절박함", "혼란", "무력감"],
    },
    aquatic: {
      primary: ["경이로움", "평온함", "신비로움"],
      secondary: ["자유로움", "고독", "불안"],
    },
    flight: {
      primary: ["자유로움", "해방감", "경이로움"],
      secondary: ["불안", "흥분", "고독"],
    },
    cosmic: {
      primary: ["경이로움", "경외감", "신비로움"],
      secondary: ["고독", "호기심", "평온함"],
    },
    slice_of_life: {
      primary: ["편안함", "그리움", "기쁨"],
      secondary: ["평온함", "아련함", "호기심"],
    },
    mystery: {
      primary: ["호기심", "긴장감", "의심"],
      secondary: ["불안", "흥분", "집중"],
    },
    adventure: {
      primary: ["흥분", "용기", "긴장감"],
      secondary: ["기쁨", "자신감", "호기심"],
    },
    fantasy: {
      primary: ["경이로움", "신비로움", "기쁨"],
      secondary: ["호기심", "평온함", "설렘"],
    },
  };

  const typeEmotionsEn: Record<DreamType, { primary: string[]; secondary: string[] }> = {
    horror: {
      primary: ["Fear", "Anxiety", "Tension"],
      secondary: ["Desperation", "Confusion", "Helplessness"],
    },
    aquatic: {
      primary: ["Wonder", "Serenity", "Mystery"],
      secondary: ["Freedom", "Solitude", "Anxiety"],
    },
    flight: {
      primary: ["Freedom", "Liberation", "Wonder"],
      secondary: ["Anxiety", "Excitement", "Solitude"],
    },
    cosmic: {
      primary: ["Wonder", "Awe", "Mystery"],
      secondary: ["Solitude", "Curiosity", "Serenity"],
    },
    slice_of_life: {
      primary: ["Comfort", "Nostalgia", "Joy"],
      secondary: ["Serenity", "Wistfulness", "Curiosity"],
    },
    mystery: {
      primary: ["Curiosity", "Tension", "Suspicion"],
      secondary: ["Anxiety", "Excitement", "Focus"],
    },
    adventure: {
      primary: ["Excitement", "Courage", "Tension"],
      secondary: ["Joy", "Confidence", "Curiosity"],
    },
    fantasy: {
      primary: ["Wonder", "Mystery", "Joy"],
      secondary: ["Curiosity", "Serenity", "Thrill"],
    },
  };

  const typeEmotions = language === "en" ? typeEmotionsEn : typeEmotionsKo;

  const { primary, secondary } = typeEmotions[dreamType];
  const pickedPrimary = primary
    .sort(() => Math.random() - 0.5)
    .slice(0, 1 + Math.floor(Math.random() * 2))
    .map(name => ({ name, intensity: Math.round(60 + Math.random() * 35) }));
  const pickedSecondary = secondary
    .sort(() => Math.random() - 0.5)
    .slice(0, 1)
    .map(name => ({ name, intensity: Math.round(20 + Math.random() * 35) }));
  const emotions = [...pickedPrimary, ...pickedSecondary]
    .sort((a, b) => b.intensity - a.intensity);

  // Interpretation templates
  const interpretationsKo: Record<DreamType, string[]> = {
    aquatic: [
      "물은 무의식과 감정의 세계를 상징합니다. 이 꿈은 당신의 내면 깊은 곳에 있는 감정을 탐색하고 싶은 욕구를 나타냅니다.",
      "수중 세계는 잠재의식의 영역입니다. 당신은 감정적 깊이를 탐구하고 있습니다.",
    ],
    flight: [
      "비행의 꿈은 자유와 해방에 대한 갈망을 나타냅니다. 현재 상황에서 벗어나고 싶은 무의식적 욕구가 반영되었습니다.",
      "하늘을 나는 꿈은 높은 목표와 이상을 향한 열망을 보여줍니다.",
    ],
    cosmic: [
      "우주는 무한한 가능성과 미지의 영역을 상징합니다. 당신은 삶에서 더 큰 의미를 찾고 있을 수 있습니다.",
      "별과 우주의 꿈은 존재의 근원적 질문에 대한 탐색을 반영합니다.",
    ],
    horror: [
      "공포의 꿈은 현실에서 마주하기 어려운 불안이나 두려움이 투영된 것입니다. 직면하지 못한 문제가 있을 수 있습니다.",
      "악몽은 해소되지 않은 스트레스의 표현입니다. 내면의 갈등을 인식하는 것이 첫걸음입니다.",
    ],
    slice_of_life: [
      "일상적 꿈은 현재 삶의 상황에 대한 무의식적 반추를 나타냅니다. 평범한 일상 속 소중함을 깨닫게 합니다.",
      "일상의 꿈은 안정과 익숙함에 대한 욕구를 보여줍니다.",
    ],
    mystery: [
      "미스터리한 꿈은 풀어야 할 과제나 미해결 상황에 대한 무의식의 메시지입니다. 해답은 이미 당신 안에 있을 수 있습니다.",
      "수수께끼의 꿈은 자아 발견의 여정을 암시합니다.",
    ],
    adventure: [
      "모험의 꿈은 도전과 성장에 대한 열망을 보여줍니다. 새로운 경험에 대한 갈증이 반영되었습니다.",
      "모험 꿈은 현재 삶에서 새로운 도전을 갈구하고 있음을 나타냅니다.",
    ],
    fantasy: [
      "판타지적 꿈은 창의성과 상상력이 활발히 작동하고 있음을 보여줍니다. 현실의 제약에서 벗어나 자유롭게 사고하고 싶은 욕구가 있습니다.",
      "마법의 세계는 일상에서 놓치고 있는 경이로움을 일깨워줍니다.",
    ],
  };

  const interpretationsEn: Record<DreamType, string[]> = {
    aquatic: [
      "Water symbolizes the world of the unconscious and emotions. This dream represents your desire to explore the feelings deep within you.",
      "The underwater world is the realm of the subconscious. You are exploring your emotional depths.",
    ],
    flight: [
      "Dreams of flight represent a yearning for freedom and liberation. They reflect an unconscious desire to break free from your current situation.",
      "Dreams of flying reveal your aspiration toward high goals and ideals.",
    ],
    cosmic: [
      "The cosmos symbolizes infinite possibilities and the unknown. You may be searching for greater meaning in life.",
      "Dreams of stars and the universe reflect a search for the fundamental questions of existence.",
    ],
    horror: [
      "Dreams of horror are projections of anxieties and fears that are difficult to confront in reality. There may be unresolved issues you have not faced.",
      "Nightmares are expressions of unresolved stress. Recognizing your inner conflicts is the first step.",
    ],
    slice_of_life: [
      "Everyday dreams represent an unconscious reflection on your current life situation. They help you realize the preciousness within ordinary daily life.",
      "Dreams of daily life reveal a desire for stability and familiarity.",
    ],
    mystery: [
      "Mysterious dreams are messages from the unconscious about unsolved puzzles or unresolved situations. The answer may already be within you.",
      "Dreams of riddles hint at a journey of self-discovery.",
    ],
    adventure: [
      "Dreams of adventure reveal a desire for challenge and growth. They reflect a thirst for new experiences.",
      "Adventure dreams indicate that you are craving new challenges in your current life.",
    ],
    fantasy: [
      "Fantasy dreams show that your creativity and imagination are actively at work. You have a desire to think freely beyond the constraints of reality.",
      "The world of magic awakens a sense of wonder that you may be missing in everyday life.",
    ],
  };

  const interpretations = language === "en" ? interpretationsEn : interpretationsKo;
  const typeInterps = interpretations[dreamType];
  const interpretation = typeInterps[Math.floor(Math.random() * typeInterps.length)];

  // World seed
  const worldTypesKo: Record<DreamType, string[]> = {
    aquatic: ["심해 왕국", "산호초 미로", "수정 호수"],
    flight: ["구름 위 도시", "천공의 성", "바람의 길"],
    cosmic: ["별의 정원", "성운 미궁", "달의 뒷면"],
    horror: ["어둠의 숲", "폐허가 된 성", "안개의 마을"],
    slice_of_life: ["꿈의 학교", "기억의 거리", "시간의 카페"],
    mystery: ["수수께끼의 탑", "거울의 미로", "비밀 도서관"],
    adventure: ["고대 던전", "용의 둥지", "보물섬"],
    fantasy: ["마법의 숲", "크리스탈 궁전", "요정의 정원"],
  };

  const worldTypesEn: Record<DreamType, string[]> = {
    aquatic: ["Deep Sea Kingdom", "Coral Maze", "Crystal Lake"],
    flight: ["City Above the Clouds", "Sky Castle", "Path of the Winds"],
    cosmic: ["Garden of Stars", "Nebula Labyrinth", "Dark Side of the Moon"],
    horror: ["Forest of Darkness", "Ruined Castle", "Village of Mist"],
    slice_of_life: ["Dream School", "Memory Lane", "Café of Time"],
    mystery: ["Tower of Riddles", "Mirror Maze", "Secret Library"],
    adventure: ["Ancient Dungeon", "Dragon's Nest", "Treasure Island"],
    fantasy: ["Enchanted Forest", "Crystal Palace", "Fairy Garden"],
  };

  const worldTypes = language === "en" ? worldTypesEn : worldTypesKo;

  const moodsKo: Record<DreamType, string[]> = {
    aquatic: ["신비로운", "고요한", "깊은"],
    flight: ["자유로운", "경쾌한", "맑은"],
    cosmic: ["장엄한", "무한한", "신성한"],
    horror: ["으스스한", "긴장된", "어두운"],
    slice_of_life: ["따뜻한", "편안한", "향수어린"],
    mystery: ["호기심 가득한", "긴장된", "신비한"],
    adventure: ["열정적인", "긴장감 넘치는", "용감한"],
    fantasy: ["환상적인", "꿈결 같은", "아름다운"],
  };

  const moodsEn: Record<DreamType, string[]> = {
    aquatic: ["mystical", "serene", "deep"],
    flight: ["free", "light", "clear"],
    cosmic: ["majestic", "infinite", "divine"],
    horror: ["eerie", "tense", "dark"],
    slice_of_life: ["warm", "cozy", "nostalgic"],
    mystery: ["curious", "suspenseful", "enigmatic"],
    adventure: ["passionate", "thrilling", "courageous"],
    fantasy: ["fantastical", "dreamy", "beautiful"],
  };

  const moods = language === "en" ? moodsEn : moodsKo;

  const conflictsKo: Record<DreamType, string[]> = {
    aquatic: ["심해의 수호자가 길을 막고 있다", "해류가 갑자기 변해 위험해졌다"],
    flight: ["폭풍이 몰려오고 있다", "날개가 점점 무거워진다"],
    cosmic: ["블랙홀이 다가오고 있다", "별의 기억이 사라지고 있다"],
    horror: ["어둠 속에서 무언가가 다가온다", "출구가 하나씩 사라지고 있다"],
    slice_of_life: ["중요한 약속 시간이 다가온다", "길을 잃어버렸다"],
    mystery: ["열쇠가 사라졌다", "마지막 단서가 풀리지 않는다"],
    adventure: ["강력한 적이 나타났다", "함정이 작동했다"],
    fantasy: ["마법의 균형이 무너지고 있다", "고대의 봉인이 풀리고 있다"],
  };

  const conflictsEn: Record<DreamType, string[]> = {
    aquatic: ["A deep-sea guardian blocks the path", "The current has suddenly become dangerous"],
    flight: ["A storm is approaching", "Your wings are growing heavier"],
    cosmic: ["A black hole is drawing near", "The memories of the stars are fading"],
    horror: ["Something is approaching from the darkness", "The exits are disappearing one by one"],
    slice_of_life: ["An important appointment is approaching", "You've lost your way"],
    mystery: ["The key has vanished", "The final clue won't solve itself"],
    adventure: ["A powerful enemy has appeared", "A trap has been triggered"],
    fantasy: ["The balance of magic is crumbling", "An ancient seal is breaking"],
  };

  const conflicts = language === "en" ? conflictsEn : conflictsKo;

  const worldTypeList = worldTypes[dreamType];
  const moodList = moods[dreamType];
  const conflictList = conflicts[dreamType];

  // Content-aware title generation: combines keywords with type-specific templates
  const titlePrefixesKo: Record<DreamType, string[]> = {
    aquatic: ["깊은 바다의", "물결 너머의", "해저에서 만난"],
    flight: ["하늘 위의", "구름을 가르는", "바람이 전하는"],
    cosmic: ["별빛 속의", "은하를 건너는", "우주가 품은"],
    horror: ["어둠 속의", "도망칠 수 없는", "공포가 잠든"],
    slice_of_life: ["일상 속의", "돌아온", "기억 속의"],
    mystery: ["숨겨진", "수수께끼의", "비밀스러운"],
    adventure: ["용감한 자의", "미지의 세계와", "운명을 건"],
    fantasy: ["마법이 깃든", "꿈결 속의", "신비로운"],
  };

  const titlePrefixesEn: Record<DreamType, string[]> = {
    aquatic: ["From the deep sea,", "Beyond the waves,", "Found beneath the sea,"],
    flight: ["Above the sky,", "Soaring through clouds,", "Carried by the wind,"],
    cosmic: ["Among the stars,", "Crossing galaxies,", "Embraced by the cosmos,"],
    horror: ["In the darkness,", "Inescapable", "Where fear sleeps,"],
    slice_of_life: ["Within the everyday,", "Returning to", "In memory of"],
    mystery: ["Hidden", "Enigmatic", "Secretive"],
    adventure: ["Of the brave,", "Into the unknown,", "A fateful"],
    fantasy: ["Enchanted", "Dreamlike", "Mystical"],
  };

  const titleSuffixesKo: Record<DreamType, string[]> = {
    aquatic: ["노래", "비밀", "항해"],
    flight: ["날개", "약속", "속삭임"],
    cosmic: ["여행", "메시지", "기억"],
    horror: ["그림자", "경고", "밤"],
    slice_of_life: ["기적", "장소", "하루"],
    mystery: ["단서", "문", "답"],
    adventure: ["여정", "모험", "전투"],
    fantasy: ["숲", "정원", "이야기"],
  };

  const titleSuffixesEn: Record<DreamType, string[]> = {
    aquatic: ["Song", "Secret", "Voyage"],
    flight: ["Wings", "Promise", "Whisper"],
    cosmic: ["Journey", "Message", "Memory"],
    horror: ["Shadow", "Warning", "Night"],
    slice_of_life: ["Miracle", "Place", "Day"],
    mystery: ["Clue", "Door", "Answer"],
    adventure: ["Quest", "Adventure", "Battle"],
    fantasy: ["Forest", "Garden", "Tale"],
  };

  const titlePrefixes = language === "en" ? titlePrefixesEn : titlePrefixesKo;
  const titleSuffixes = language === "en" ? titleSuffixesEn : titleSuffixesKo;

  // Build title using the first keyword from the dream content
  const mainKeyword = keywords[0] || "";
  const prefix = titlePrefixes[dreamType][Math.floor(Math.random() * titlePrefixes[dreamType].length)];
  const suffix = titleSuffixes[dreamType][Math.floor(Math.random() * titleSuffixes[dreamType].length)];

  let titles: string[];
  if (language === "en") {
    titles = mainKeyword
      ? [`${prefix} ${mainKeyword}'s ${suffix}`]
      : [`${prefix} ${suffix}`];
  } else {
    titles = mainKeyword
      ? [`${prefix} ${mainKeyword}의 ${suffix}`, `${mainKeyword}과(와) ${prefix} ${suffix}`]
      : [`${prefix} ${suffix}`];
  }

  return {
    keywords,
    emotions,
    interpretation,
    dreamType,
    worldSeed: {
      worldType: worldTypeList[Math.floor(Math.random() * worldTypeList.length)],
      elements: keywords.slice(0, 4),
      mood: moodList[Math.floor(Math.random() * moodList.length)],
      conflict: conflictList[Math.floor(Math.random() * conflictList.length)],
    },
    title: titles[Math.floor(Math.random() * titles.length)],
  };
}
