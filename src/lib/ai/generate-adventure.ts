import type {
  DreamAnalysis,
  DreamType,
  Personality,
  AdventureScene,
  AdventureChoice,
  AdventureResult,
  Item,
  ItemTemplate,
} from "@/types";
import { ITEM_POOL } from "@/types";

// ============================================================
// Adventure Generator — Dream-Type-Aware Story System
// ============================================================
// Each dream type has unique narrative arcs, choices, and endings
// that incorporate the user's dream keywords and world seed.
// In production, this would be replaced by Claude API streaming.

const PERSONALITY_TONES: Record<Personality, { prefix: string; style: string }> = {
  brave: { prefix: "용감하게", style: "전투적이고 도전적인" },
  cautious: { prefix: "신중하게", style: "관찰적이고 분석적인" },
  curious: { prefix: "호기심 가득", style: "탐험적이고 발견하는" },
  emotional: { prefix: "감성적으로", style: "공감하고 교감하는" },
};

const PERSONALITY_TONES_EN: Record<Personality, { prefix: string; style: string }> = {
  brave: { prefix: "bravely", style: "combative and challenging" },
  cautious: { prefix: "carefully", style: "observant and analytical" },
  curious: { prefix: "curiously", style: "exploratory and discovering" },
  emotional: { prefix: "empathetically", style: "compassionate and connecting" },
};

// --- Narrative templates per dream type ---
// Each template uses: {world}, {el0}, {el1}, {mood}, {conflict},
// {kw0}~{kw3}, {emotion}, {tone}

interface NarrativeArc {
  scenes: [string, string, string, string]; // 4 scene texts
  choices: [ChoiceSet, ChoiceSet, ChoiceSet, ChoiceSet]; // choices per scene
  endings: { success: string; partial: string; fail: string };
}

type ChoiceSet = [ChoiceTemplate, ChoiceTemplate, ChoiceTemplate];
interface ChoiceTemplate {
  text: string;
  personality: Personality;
}

const NARRATIVES: Record<DreamType, NarrativeArc> = {
  horror: {
    scenes: [
      `눈을 떠보니 {world}의 한가운데에 서 있었습니다.\n\n{mood} 기운이 사방을 감싸고, {el0}이(가) 어둠 속에서 희미하게 보입니다. 어디선가 알 수 없는 소리가 들려오고, 등 뒤로 한기가 스칩니다.\n\n당신의 수호자가 {tone} 어둠을 응시합니다. {kw0}의 기운이 점점 강해지고 있습니다.`,
      `어둠 속을 더 깊이 들어가자, {el1}이(가) 길을 가로막고 있습니다.\n\n갑자기 {conflict}. 심장이 빠르게 뛰기 시작합니다. {emotion}이(가) 온몸을 감싸며, {kw1}의 그림자가 벽을 타고 흐릅니다.\n\n뒤에서 무언가가 다가오는 기척이 느껴집니다.`,
      `도망칠 곳이 없습니다!\n\n{kw0}과(와) {kw1}이(가) 뒤엉켜 거대한 형체를 이루며 앞을 가로막습니다. {conflict}. 공포가 극에 달합니다.\n\n하지만 자세히 보니, 이 존재는 당신의 꿈이 만들어낸 {kw2}의 화신입니다. 맞서야 합니다.`,
      `최후의 순간입니다.\n\n{world}의 핵심에서, {el0}과(와) {el1}이(가) 소용돌이치며 거대한 공포의 근원이 모습을 드러냅니다. {kw0}에서 시작된 이 악몽의 정체와 마주했습니다.\n\n이것을 어떻게 끝낼 것인가?`,
    ],
    choices: [
      [
        { text: "어둠 속으로 당당하게 걸어 들어간다", personality: "brave" },
        { text: "소리의 근원을 파악하며 조심스럽게 이동한다", personality: "cautious" },
        { text: "공포의 정체가 궁금해 소리를 따라간다", personality: "curious" },
      ],
      [
        { text: "뒤돌아 위협에 맞서 소리친다", personality: "brave" },
        { text: "숨을 죽이고 은신처를 찾는다", personality: "cautious" },
        { text: "그림자에게 말을 건다 — 너는 무엇이냐", personality: "emotional" },
      ],
      [
        { text: "두려움을 이겨내고 정면으로 돌진한다", personality: "brave" },
        { text: "약점을 찾아 공포의 패턴을 분석한다", personality: "cautious" },
        { text: "공포의 근원과 교감하여 이해하려 한다", personality: "emotional" },
      ],
      [
        { text: "모든 용기를 모아 공포의 근원을 부순다", personality: "brave" },
        { text: "꿈이라는 것을 인식하고 공포를 직시한다", personality: "emotional" },
        { text: "공포의 패턴 속 숨겨진 약점을 공략한다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `당신은 공포를 정면으로 마주하고 이겨냈습니다.\n\n{world}의 어둠이 걷히며, {kw0}의 그림자가 빛으로 바뀝니다. 공포는 사라지고, 그 자리에 용기의 결정이 남았습니다.\n\n"두려움을 이긴 자에게 평화가 찾아옵니다."\n\n🌟 모험 성공!`,
      partial: `공포에서 벗어나긴 했지만, 완전히 극복하지는 못했습니다.\n\n{world}의 일부가 여전히 어둠에 잠겨 있지만, 당신은 살아남았습니다. {kw0}의 기억은 흐릿하게 남아 있습니다.\n\n"공포와 마주한 것만으로도 큰 용기입니다."\n\n⭐ 모험 부분 성공`,
      fail: `공포가 너무 강했습니다.\n\n{world}의 어둠이 당신을 삼키려 하지만, 마지막 순간 꿈에서 깨어납니다. {kw0}의 기억만이 식은땀과 함께 남습니다.\n\n"다음에는 더 강한 마음으로 돌아오세요."\n\n💫 다음에 다시 도전!`,
    },
  },

  aquatic: {
    scenes: [
      `눈을 떠보니 {world}의 수면 위에 떠 있었습니다.\n\n{mood} 물결이 일렁이고, 저 아래로 {el0}이(가) 희미하게 빛나고 있습니다. {kw0}의 향기가 바닷바람에 실려 옵니다.\n\n당신의 수호자가 {tone} 깊은 바다를 내려다봅니다.`,
      `물속으로 들어가자, 세계가 완전히 달라집니다.\n\n{el1}이(가) 주위를 맴돌고, {kw1}이(가) 해류를 따라 흐르고 있습니다. {emotion}이(가) 몸을 감싸며, 심해의 노래가 들려옵니다.\n\n그런데 갑자기 {conflict}.`,
      `해류가 당신을 깊은 곳으로 끌어당기고 있습니다!\n\n{kw0}과(와) {kw2}이(가) 소용돌이 속에서 빛을 발합니다. 심해의 수호자가 나타나 길을 막습니다.\n\n이 존재는 적인지, 아군인지 알 수 없습니다. {conflict}이(가) 점점 심해집니다.`,
      `심해의 가장 깊은 곳에 도달했습니다.\n\n{world}의 핵심에서 {el0}과(와) {el1}이(가) 어우러져 거대한 빛의 산호를 형성하고 있습니다. {kw0}에서 비롯된 이 바다의 비밀이 눈앞에 펼쳐집니다.\n\n마지막 선택의 순간입니다.`,
    ],
    choices: [
      [
        { text: "깊은 바다로 과감하게 뛰어든다", personality: "brave" },
        { text: "물의 흐름을 먼저 관찰하고 안전한 경로를 찾는다", personality: "cautious" },
        { text: "빛나는 것이 무엇인지 호기심에 따라간다", personality: "curious" },
      ],
      [
        { text: "해류에 맞서 힘차게 헤엄친다", personality: "brave" },
        { text: "해류의 방향을 이용해 우회한다", personality: "cautious" },
        { text: "심해의 노래에 귀를 기울이며 교감한다", personality: "emotional" },
      ],
      [
        { text: "수호자를 향해 용감하게 다가간다", personality: "brave" },
        { text: "수호자의 행동 패턴을 관찰한다", personality: "cautious" },
        { text: "수호자에게 평화의 의사를 전한다", personality: "emotional" },
      ],
      [
        { text: "빛의 산호를 손으로 직접 만져본다", personality: "brave" },
        { text: "바다의 비밀을 이해하고 고요히 받아들인다", personality: "emotional" },
        { text: "산호의 구조를 분석하여 비밀을 풀어낸다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `바다가 당신을 받아들였습니다.\n\n{world}의 깊은 곳에서 따뜻한 빛이 당신을 감싸며, {kw0}의 비밀이 마음속에 새겨집니다. 물결이 당신을 부드럽게 수면 위로 데려갑니다.\n\n"바다의 기억을 간직하세요. 당신은 심해의 친구입니다."\n\n🌟 모험 성공!`,
      partial: `바다의 일부만 이해할 수 있었습니다.\n\n{world}에서 돌아왔지만, {kw0}의 의미는 아직 완전히 풀리지 않았습니다. 그래도 깊은 바다의 평온함은 마음에 남아 있습니다.\n\n"바다는 언제나 기다리고 있습니다."\n\n⭐ 모험 부분 성공`,
      fail: `해류가 너무 강했습니다.\n\n{world}의 깊은 곳에서 밀려나 수면 위로 떠올랐습니다. {kw0}의 비밀은 아직 풀리지 않았지만, 바다의 고요함만은 기억에 남습니다.\n\n"다음에는 더 깊이 다가갈 수 있을 거예요."\n\n💫 다음에 다시 도전!`,
    },
  },

  flight: {
    scenes: [
      `눈을 떠보니 {world}의 꼭대기에 서 있었습니다.\n\n{mood} 바람이 불어오고, 발 아래로 끝없는 하늘이 펼쳐집니다. {el0}이(가) 구름 사이로 보이며, {kw0}의 기운이 날개처럼 등 뒤에서 펄럭입니다.\n\n당신의 수호자가 {tone} 하늘을 올려다봅니다.`,
      `하늘로 솟아올라 구름 위를 날고 있습니다.\n\n{el1}이(가) 저 멀리 보이고, {kw1}이(가) 바람을 타고 옆을 스쳐갑니다. {emotion}이(가) 가슴을 채우며, 자유의 느낌이 밀려옵니다.\n\n하지만 저 앞에서 {conflict}.`,
      `바람이 급변합니다!\n\n{conflict}. 갑작스러운 기류 변화에 균형을 잃을 뻔합니다. {kw0}과(와) {kw2}이(가) 폭풍 속에서 소용돌이칩니다.\n\n구름 틈으로 신비로운 빛줄기가 보입니다. 저곳에 답이 있을까요?`,
      `폭풍의 눈에 도달했습니다.\n\n{world}의 가장 높은 곳에서, {el0}과(와) {el1}이(가) 빛의 날개를 펼치고 있습니다. {kw0}에서 시작된 이 하늘의 의미가 드디어 모습을 드러냅니다.\n\n마지막 비행을 시작합니다.`,
    ],
    choices: [
      [
        { text: "두려움 없이 절벽에서 뛰어내려 날아간다", personality: "brave" },
        { text: "바람의 방향을 확인하고 안전하게 활공한다", personality: "cautious" },
        { text: "구름 사이 빛나는 곳을 향해 탐험한다", personality: "curious" },
      ],
      [
        { text: "폭풍을 뚫고 곧장 목적지로 날아간다", personality: "brave" },
        { text: "기류를 이용해 효율적으로 이동한다", personality: "cautious" },
        { text: "바람의 노래에 귀를 기울이며 교감한다", personality: "emotional" },
      ],
      [
        { text: "폭풍 속으로 정면 돌파한다", personality: "brave" },
        { text: "폭풍의 약한 지점을 찾아 우회한다", personality: "cautious" },
        { text: "빛줄기를 향해 본능적으로 날아간다", personality: "curious" },
      ],
      [
        { text: "모든 힘을 담아 가장 높이 솟아오른다", personality: "brave" },
        { text: "하늘의 의미를 마음으로 느끼며 받아들인다", personality: "emotional" },
        { text: "빛의 날개의 패턴을 읽고 동조한다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `당신은 하늘의 끝에 도달했습니다.\n\n{world}의 가장 높은 곳에서, 바람이 당신의 이름을 속삭입니다. {kw0}의 자유가 날개가 되어 영원히 함께합니다.\n\n"하늘은 한계가 없습니다. 당신의 날개도 마찬가지예요."\n\n🌟 모험 성공!`,
      partial: `높이 날았지만, 가장 높은 곳에는 닿지 못했습니다.\n\n{world}의 중턱에서 부드럽게 착지합니다. {kw0}의 바람은 여전히 등을 밀어주고 있습니다.\n\n"다음에는 더 높이 날 수 있을 거예요."\n\n⭐ 모험 부분 성공`,
      fail: `바람이 너무 거셌습니다.\n\n{world}에서 밀려나 부드러운 구름 위에 떨어졌습니다. 날개는 잠시 쉬지만, {kw0}의 하늘은 언제나 당신을 기다립니다.\n\n"쉬어가는 것도 비행의 일부입니다."\n\n💫 다음에 다시 도전!`,
    },
  },

  cosmic: {
    scenes: [
      `눈을 떠보니 {world}의 한복판에 떠 있었습니다.\n\n{mood} 빛이 사방에서 반짝이고, {el0}이(가) 무중력 속에서 천천히 회전합니다. {kw0}의 기운이 별처럼 빛나며 주변을 맴돕니다.\n\n당신의 수호자가 {tone} 별들을 바라봅니다.`,
      `성운을 가로질러 더 깊은 우주로 나아갑니다.\n\n{el1}이(가) 가까이 다가오고, {kw1}의 에너지가 파동처럼 전해옵니다. {emotion}이(가) 우주의 고요함과 어우러집니다.\n\n그때 {conflict}.`,
      `시공간이 뒤틀리기 시작합니다!\n\n{conflict}. {kw0}과(와) {kw2}이(가) 차원의 경계에서 빛을 발합니다. 우주의 법칙이 무너지는 순간, 고대의 메시지가 들려옵니다.\n\n이 메시지를 어떻게 받아들일 것인가?`,
      `우주의 중심에 도달했습니다.\n\n{world}의 가장 깊은 곳에서, {el0}과(와) {el1}이(가) 하나의 별로 합쳐지며 우주의 비밀을 드러냅니다. {kw0}에서 시작된 이 여정의 끝에 서 있습니다.\n\n영원의 선택입니다.`,
    ],
    choices: [
      [
        { text: "별빛을 향해 곧장 돌진한다", personality: "brave" },
        { text: "별들의 배열을 관찰하며 경로를 계산한다", personality: "cautious" },
        { text: "가장 신비로운 빛을 따라 탐사한다", personality: "curious" },
      ],
      [
        { text: "에너지 파동을 맞서며 전진한다", personality: "brave" },
        { text: "파동의 주파수를 분석하여 대응한다", personality: "cautious" },
        { text: "우주의 고요함 속에서 내면의 목소리를 듣는다", personality: "emotional" },
      ],
      [
        { text: "차원의 경계를 돌파하여 전진한다", personality: "brave" },
        { text: "메시지의 패턴을 해독하려 시도한다", personality: "cautious" },
        { text: "고대의 메시지에 마음을 열고 응답한다", personality: "emotional" },
      ],
      [
        { text: "우주의 핵심을 향해 전력으로 나아간다", personality: "brave" },
        { text: "우주의 비밀과 교감하여 하나가 된다", personality: "emotional" },
        { text: "별의 구조를 분석하여 비밀을 풀어낸다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `우주가 당신에게 비밀을 열어주었습니다.\n\n{world}의 중심에서, 별빛이 당신의 기억에 새겨집니다. {kw0}의 의미가 은하처럼 마음속에 펼쳐집니다.\n\n"우주는 당신의 일부이고, 당신도 우주의 일부입니다."\n\n🌟 모험 성공!`,
      partial: `우주의 일부를 이해했지만, 전체는 아직 먼 이야기입니다.\n\n{world}에서 돌아오며, {kw0}의 빛이 여전히 기억 속에 남아 있습니다.\n\n"별들은 인내하는 자에게 답을 줍니다."\n\n⭐ 모험 부분 성공`,
      fail: `우주의 힘이 너무 광대했습니다.\n\n{world}의 가장자리로 밀려났지만, 별빛은 여전히 길을 비추고 있습니다. {kw0}의 수수께끼는 다음 여행을 기다립니다.\n\n"우주는 서두르지 않습니다."\n\n💫 다음에 다시 도전!`,
    },
  },

  slice_of_life: {
    scenes: [
      `눈을 떠보니 {world}에 앉아 있었습니다.\n\n{mood} 분위기 속에 {el0}이(가) 눈에 들어옵니다. 어디선가 익숙한 {kw0}의 냄새가 납니다. 따뜻하면서도 묘하게 낯선 곳입니다.\n\n당신의 수호자가 {tone} 주위를 살핍니다.`,
      `익숙한 듯 낯선 거리를 걷고 있습니다.\n\n{el1}이(가) 건너편에 보이고, {kw1}을(를) 떠올리게 하는 장면이 스쳐갑니다. {emotion}이(가) 가슴 한켠을 적십니다.\n\n그때 {conflict}.`,
      `예상치 못한 상황이 벌어졌습니다!\n\n{conflict}. {kw0}과(와) {kw2}에 대한 기억이 뒤섞이며 혼란스러워집니다.\n\n하지만 주변 사람들의 따뜻한 시선이 느껴집니다. 이 상황을 어떻게 풀어갈까요?`,
      `모든 것이 하나로 모이는 순간입니다.\n\n{world}의 한가운데에서, {el0}과(와) {el1}이(가) 어우러져 잊고 있던 소중한 기억을 불러일으킵니다. {kw0}이(가) 가진 진짜 의미를 깨달을 때입니다.`,
    ],
    choices: [
      [
        { text: "익숙한 느낌을 믿고 길을 따라간다", personality: "brave" },
        { text: "주변을 천천히 둘러보며 단서를 찾는다", personality: "cautious" },
        { text: "낯선 골목에서 들려오는 소리를 따라간다", personality: "curious" },
      ],
      [
        { text: "기억 속 장면을 향해 달려간다", personality: "brave" },
        { text: "스쳐가는 기억을 차분히 되짚어본다", personality: "cautious" },
        { text: "감정에 솔직하게 그 기억에 빠져든다", personality: "emotional" },
      ],
      [
        { text: "자신감 있게 상황을 주도하여 해결한다", personality: "brave" },
        { text: "차근차근 상황을 정리하며 풀어간다", personality: "cautious" },
        { text: "주변 사람들에게 진심을 담아 도움을 청한다", personality: "emotional" },
      ],
      [
        { text: "소중한 기억을 향해 뛰어간다", personality: "brave" },
        { text: "기억의 의미를 마음 깊이 받아들인다", personality: "emotional" },
        { text: "기억의 조각들을 논리적으로 조합한다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `잊고 있던 소중한 것을 되찾았습니다.\n\n{world}에서의 시간이 따뜻한 빛으로 마무리됩니다. {kw0}의 기억이 선물처럼 마음에 남습니다.\n\n"일상의 소중함을 잊지 마세요."\n\n🌟 모험 성공!`,
      partial: `기억의 일부를 떠올렸지만, 완전하지는 않습니다.\n\n{world}의 풍경이 서서히 흐려지지만, {kw0}의 따뜻함은 마음에 남아 있습니다.\n\n"기억은 언제든 돌아옵니다."\n\n⭐ 모험 부분 성공`,
      fail: `기억이 안개처럼 흩어져버렸습니다.\n\n{world}에서 돌아왔지만, {kw0}의 정확한 모습은 떠오르지 않습니다. 그래도 따뜻했던 느낌만은 남아 있습니다.\n\n"다음에 다시 만날 수 있을 거예요."\n\n💫 다음에 다시 도전!`,
    },
  },

  mystery: {
    scenes: [
      `눈을 떠보니 {world}의 입구에 서 있었습니다.\n\n{mood} 분위기가 감돌고, {el0}이(가) 수상하게 놓여 있습니다. {kw0}과(와) 관련된 단서가 여기 어딘가에 숨겨져 있습니다.\n\n당신의 수호자가 {tone} 주변의 흔적을 살핍니다.`,
      `첫 번째 단서를 발견했습니다.\n\n{el1}에서 {kw1}과(와) 관련된 표식이 발견됩니다. {emotion}이(가) 밀려오지만, 이성적으로 판단해야 합니다.\n\n하지만 {conflict}. 단서가 사라지기 전에 행동해야 합니다.`,
      `수수께끼가 점점 깊어집니다!\n\n{kw0}, {kw1}, {kw2}의 단서들이 서로 연결되기 시작합니다. {conflict}이(가) 전체 퍼즐의 핵심입니다.\n\n누군가가 이 비밀을 감추려 하고 있습니다. 진실에 다가가야 합니다.`,
      `모든 단서가 하나의 답을 가리킵니다.\n\n{world}의 가장 깊은 방에서, {el0}과(와) {el1}이(가) 최종 퍼즐을 형성하고 있습니다. {kw0}의 진짜 비밀이 곧 밝혀집니다.\n\n마지막 단서를 어떻게 사용할 것인가?`,
    ],
    choices: [
      [
        { text: "직감을 믿고 가장 수상한 곳을 조사한다", personality: "brave" },
        { text: "모든 흔적을 체계적으로 수집하고 분석한다", personality: "cautious" },
        { text: "숨겨진 통로가 있을 것 같은 곳을 탐색한다", personality: "curious" },
      ],
      [
        { text: "시간이 없다, 바로 단서를 움켜잡는다", personality: "brave" },
        { text: "단서의 진위를 먼저 검증한다", personality: "cautious" },
        { text: "단서가 불러일으키는 감정에 집중한다", personality: "emotional" },
      ],
      [
        { text: "비밀을 감추는 자를 직접 추적한다", personality: "brave" },
        { text: "단서들의 연결고리를 논리적으로 추론한다", personality: "cautious" },
        { text: "퍼즐의 빈 곳을 직감으로 채운다", personality: "curious" },
      ],
      [
        { text: "퍼즐을 강제로 완성시킨다", personality: "brave" },
        { text: "비밀의 의미를 마음으로 느껴 이해한다", personality: "emotional" },
        { text: "논리적 추론으로 최종 답을 도출한다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `미스터리가 풀렸습니다!\n\n{world}의 비밀이 드러나며, {kw0}의 진짜 의미가 밝혀집니다. 모든 단서가 하나의 이야기를 완성합니다.\n\n"진실은 찾는 자에게 모습을 드러냅니다."\n\n🌟 모험 성공!`,
      partial: `일부 수수께끼는 풀었지만, 아직 빈 조각이 남아 있습니다.\n\n{world}의 비밀 중 일부를 알게 되었습니다. {kw0}의 단서가 다음 탐색의 열쇠가 될 것입니다.\n\n"모든 수수께끼에는 답이 있습니다."\n\n⭐ 모험 부분 성공`,
      fail: `단서가 사라져버렸습니다.\n\n{world}의 비밀은 다시 어둠 속에 묻혔습니다. 하지만 {kw0}에 대한 기억이 실마리로 남아 있습니다.\n\n"수수께끼는 인내하는 자를 기다립니다."\n\n💫 다음에 다시 도전!`,
    },
  },

  adventure: {
    scenes: [
      `눈을 떠보니 {world}의 입구에 서 있었습니다.\n\n{mood} 분위기가 심장을 뛰게 만들고, {el0}이(가) 저 앞에 우뚝 서 있습니다. {kw0}의 에너지가 전투의 기운을 불러일으킵니다.\n\n당신의 수호자가 {tone} 무기를 들어올립니다.`,
      `첫 번째 장벽을 넘어 더 깊이 진입합니다.\n\n{el1}이(가) 수호하는 구역에 도달했습니다. {kw1}의 흔적이 곳곳에 남아 있고, {emotion}이(가) 전투 본능을 깨웁니다.\n\n그때 {conflict}!`,
      `강력한 적이 나타났습니다!\n\n{kw0}과(와) {kw2}의 힘을 가진 존재가 앞을 가로막습니다. {conflict}. 이 전투의 승패가 모험의 결과를 좌우합니다.\n\n지금까지의 경험이 시험대에 오릅니다.`,
      `최종 보스와 마주했습니다.\n\n{world}의 가장 깊은 곳에서, {el0}과(와) {el1}의 힘을 모두 흡수한 궁극의 존재가 기다리고 있습니다. {kw0}에서 비롯된 이 모험의 마지막 전투입니다.\n\n모든 것을 걸 때입니다!`,
    ],
    choices: [
      [
        { text: "함성을 지르며 정면 돌격한다", personality: "brave" },
        { text: "지형을 파악하고 전략을 세운다", personality: "cautious" },
        { text: "숨겨진 경로로 적의 뒤를 친다", personality: "curious" },
      ],
      [
        { text: "적에게 먼저 공격을 가한다", personality: "brave" },
        { text: "적의 공격 패턴을 관찰하고 반격한다", personality: "cautious" },
        { text: "적과 대화를 시도하여 의중을 파악한다", personality: "emotional" },
      ],
      [
        { text: "전력을 다해 정면 승부를 건다", personality: "brave" },
        { text: "적의 약점을 공략하여 효율적으로 싸운다", personality: "cautious" },
        { text: "예상치 못한 방법으로 상황을 뒤집는다", personality: "curious" },
      ],
      [
        { text: "한계를 넘어서는 일격을 날린다", personality: "brave" },
        { text: "궁극의 존재와 교감하여 화해를 시도한다", personality: "emotional" },
        { text: "축적된 데이터로 완벽한 전략을 실행한다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `위대한 승리를 거두었습니다!\n\n{world}의 적을 물리치고, {kw0}의 보물이 당신의 것이 됩니다. 영웅의 이름이 이 세계에 새겨집니다.\n\n"용감한 전사여, 당신의 전설이 시작됩니다."\n\n🌟 모험 성공!`,
      partial: `전투에서 살아남았지만, 완전한 승리는 아닙니다.\n\n{world}에서 돌아왔습니다. {kw0}과의 전투 경험이 당신을 더 강하게 만들었습니다.\n\n"패배하지 않았다면, 그것은 승리입니다."\n\n⭐ 모험 부분 성공`,
      fail: `강적에게 밀려났습니다.\n\n{world}에서 후퇴했지만, 전투에서 배운 것들이 있습니다. {kw0}의 약점을 다음에는 공략할 수 있을 것입니다.\n\n"진정한 전사는 패배에서 일어섭니다."\n\n💫 다음에 다시 도전!`,
    },
  },

  fantasy: {
    scenes: [
      `눈을 떠보니 {world}에 서 있었습니다.\n\n{mood} 마법의 기운이 공기 중에 흐르고, {el0}이(가) 환상적인 빛을 발하고 있습니다. {kw0}이(가) 마법처럼 주위를 맴돌며 당신을 부릅니다.\n\n당신의 수호자가 {tone} 마법의 기운을 느낍니다.`,
      `마법의 길을 따라 더 깊이 들어갑니다.\n\n{el1}이(가) 나타나 신비로운 춤을 추고 있습니다. {kw1}의 마력이 공기를 채우며, {emotion}이(가) 마법과 함께 피어납니다.\n\n그런데 {conflict}.`,
      `마법의 균형이 무너지기 시작합니다!\n\n{conflict}. {kw0}과(와) {kw2}의 마력이 충돌하며 예측할 수 없는 현상이 일어납니다.\n\n이 혼란을 바로잡을 수 있는 것은 당신의 선택뿐입니다.`,
      `마법의 핵심에 도달했습니다.\n\n{world}의 가장 신비로운 곳에서, {el0}과(와) {el1}이(가) 거대한 마법진을 형성하고 있습니다. {kw0}에서 시작된 이 마법 이야기의 마지막 주문을 읊을 때입니다.`,
    ],
    choices: [
      [
        { text: "마법의 빛을 향해 자신 있게 걸어간다", personality: "brave" },
        { text: "마법의 패턴을 관찰하며 조심스럽게 다가간다", personality: "cautious" },
        { text: "가장 아름다운 마법의 빛을 따라간다", personality: "curious" },
      ],
      [
        { text: "마력의 파동을 직접 몸으로 받아낸다", personality: "brave" },
        { text: "마력의 흐름을 분석하여 제어하려 한다", personality: "cautious" },
        { text: "마법의 존재와 교감하여 친구가 된다", personality: "emotional" },
      ],
      [
        { text: "혼란 속으로 뛰어들어 균형을 바로잡는다", personality: "brave" },
        { text: "마법의 충돌 원리를 파악하여 중재한다", personality: "cautious" },
        { text: "마법에 자신의 감정을 실어 조화시킨다", personality: "emotional" },
      ],
      [
        { text: "모든 마력을 모아 마법진을 활성화한다", personality: "brave" },
        { text: "마법의 의미를 마음으로 이해하고 받아들인다", personality: "emotional" },
        { text: "마법진의 구조를 해석하여 완성한다", personality: "cautious" },
      ],
    ],
    endings: {
      success: `마법이 완성되었습니다!\n\n{world}에 평화가 찾아오며, {kw0}의 마법이 아름다운 빛으로 세계를 감쌉니다. 당신은 이 세계의 진정한 마법사가 되었습니다.\n\n"마법은 믿는 자에게 힘을 줍니다."\n\n🌟 모험 성공!`,
      partial: `마법이 불완전하게 발동했습니다.\n\n{world}의 일부에만 빛이 돌아왔습니다. {kw0}의 마력이 아직 온전하지 않지만, 시작은 좋습니다.\n\n"불완전한 마법도 마법입니다."\n\n⭐ 모험 부분 성공`,
      fail: `마법이 흩어져버렸습니다.\n\n{world}의 마법이 약해졌지만, 사라진 것은 아닙니다. {kw0}의 마력은 다음 기회를 위해 잠들어 있습니다.\n\n"마법은 사라지지 않습니다. 다시 돌아올 거예요."\n\n💫 다음에 다시 도전!`,
    },
  },
};

// ============================================================
// English Narrative Templates
// ============================================================

const NARRATIVES_EN: Record<DreamType, NarrativeArc> = {
  horror: {
    scenes: [
      `You open your eyes and find yourself standing in the heart of {world}.\n\n{mood} energy permeates the air, and {el0} is barely visible in the darkness. An unidentifiable sound echoes from somewhere, and a chill creeps up your spine.\n\nYour guardian {tone} stares into the darkness. The presence of {kw0} grows stronger by the moment.`,
      `Deeper into the darkness, {el1} blocks the path ahead.\n\nSuddenly, {conflict}. Your heart pounds furiously. {emotion} washes over your body as shadows of {kw1} slither along the walls.\n\nSomething is approaching from behind.`,
      `There is nowhere to run!\n\n{kw0} and {kw1} twist together into a towering shape that bars your way. {conflict}. Terror reaches its peak.\n\nBut on closer inspection, this entity is an incarnation of {kw2}, born from your own dream. You must face it.`,
      `The final moment has arrived.\n\nAt the core of {world}, {el0} and {el1} swirl together as the source of all fear reveals itself. You stand face to face with the true nature of this nightmare that began with {kw0}.\n\nHow will you end this?`,
    ],
    choices: [
      [
        { text: "Stride boldly into the darkness", personality: "brave" },
        { text: "Track the source of the sound and move cautiously", personality: "cautious" },
        { text: "Follow the sound, curious about what lurks within", personality: "curious" },
      ],
      [
        { text: "Turn and shout defiance at the threat", personality: "brave" },
        { text: "Hold your breath and find a place to hide", personality: "cautious" },
        { text: "Speak to the shadow \u2014 what are you?", personality: "emotional" },
      ],
      [
        { text: "Overcome the fear and charge head-on", personality: "brave" },
        { text: "Analyze the patterns of terror for a weakness", personality: "cautious" },
        { text: "Reach out to the source of fear to understand it", personality: "emotional" },
      ],
      [
        { text: "Gather every ounce of courage and shatter the source of fear", personality: "brave" },
        { text: "Recognize this is a dream and confront the fear directly", personality: "emotional" },
        { text: "Exploit the hidden weakness in the pattern of terror", personality: "cautious" },
      ],
    ],
    endings: {
      success: `You faced the fear head-on and conquered it.\n\nThe darkness of {world} lifts as the shadow of {kw0} transforms into light. The terror is gone, and in its place a crystal of courage remains.\n\n"Peace comes to those who triumph over fear."\n\n\u{1F31F} Adventure Complete!`,
      partial: `You escaped the fear, but did not fully overcome it.\n\nParts of {world} still lie cloaked in shadow, yet you survived. The memory of {kw0} lingers, faint but present.\n\n"Facing your fear at all takes great courage."\n\n\u2B50 Partial Success`,
      fail: `The fear was too overwhelming.\n\nThe darkness of {world} nearly swallows you, but at the last moment you awaken from the dream. Only the memory of {kw0} remains, along with a cold sweat.\n\n"Return next time with a stronger heart."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  aquatic: {
    scenes: [
      `You open your eyes and find yourself floating on the surface of {world}.\n\n{mood} waves ripple gently, and far below, {el0} glimmers with a faint light. The scent of {kw0} drifts on the ocean breeze.\n\nYour guardian {tone} gazes down into the deep.`,
      `You slip beneath the surface, and the world transforms entirely.\n\n{el1} circles around you as {kw1} drifts along the current. {emotion} envelops you, and the song of the deep reaches your ears.\n\nThen suddenly, {conflict}.`,
      `The current is pulling you into the depths!\n\n{kw0} and {kw2} radiate light within the vortex. A guardian of the deep appears, blocking your path.\n\nYou cannot tell whether this being is friend or foe. {conflict} intensifies.`,
      `You have reached the deepest point of the abyss.\n\nAt the heart of {world}, {el0} and {el1} merge to form a colossal coral of light. The secret of this ocean, born from {kw0}, unfolds before your eyes.\n\nThe moment of final choice is here.`,
    ],
    choices: [
      [
        { text: "Dive boldly into the deep", personality: "brave" },
        { text: "Observe the currents and find a safe route", personality: "cautious" },
        { text: "Follow the glowing light out of curiosity", personality: "curious" },
      ],
      [
        { text: "Swim powerfully against the current", personality: "brave" },
        { text: "Use the current's direction to navigate around", personality: "cautious" },
        { text: "Listen to the song of the deep and connect with it", personality: "emotional" },
      ],
      [
        { text: "Approach the guardian with courage", personality: "brave" },
        { text: "Study the guardian's behavior patterns", personality: "cautious" },
        { text: "Signal peaceful intent to the guardian", personality: "emotional" },
      ],
      [
        { text: "Reach out and touch the coral of light directly", personality: "brave" },
        { text: "Accept the ocean's secret with quiet understanding", personality: "emotional" },
        { text: "Analyze the coral's structure to unlock the secret", personality: "cautious" },
      ],
    ],
    endings: {
      success: `The ocean has accepted you.\n\nFrom the depths of {world}, warm light embraces you as the secret of {kw0} is etched into your heart. The waves carry you gently back to the surface.\n\n"Carry the ocean's memory with you. You are a friend of the deep."\n\n\u{1F31F} Adventure Complete!`,
      partial: `You understood only part of the ocean's mystery.\n\nYou returned from {world}, but the meaning of {kw0} remains only partially revealed. Still, the tranquility of the deep lingers in your heart.\n\n"The ocean is always waiting."\n\n\u2B50 Partial Success`,
      fail: `The current was too strong.\n\nSwept away from the depths of {world}, you surface once more. The secret of {kw0} remains unsolved, but the ocean's calm stays with you.\n\n"Next time, you will reach deeper."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  flight: {
    scenes: [
      `You open your eyes and find yourself standing atop {world}.\n\n{mood} wind sweeps toward you, and an endless sky stretches below your feet. {el0} is visible between the clouds as the essence of {kw0} flutters behind you like wings.\n\nYour guardian {tone} looks up at the sky.`,
      `You soar skyward, flying above the clouds.\n\n{el1} appears in the distance as {kw1} drifts past on the wind. {emotion} fills your chest, and a rush of freedom washes over you.\n\nBut up ahead, {conflict}.`,
      `The wind shifts violently!\n\n{conflict}. A sudden change in the air currents nearly throws you off balance. {kw0} and {kw2} spiral within the storm.\n\nA mysterious beam of light breaks through the clouds. Could the answer lie there?`,
      `You have reached the eye of the storm.\n\nAt the highest point of {world}, {el0} and {el1} spread wings of light. The meaning of this sky, which began with {kw0}, finally reveals itself.\n\nThe final flight begins.`,
    ],
    choices: [
      [
        { text: "Leap fearlessly from the cliff and take flight", personality: "brave" },
        { text: "Check the wind direction and glide safely", personality: "cautious" },
        { text: "Explore toward the gleaming break in the clouds", personality: "curious" },
      ],
      [
        { text: "Fly straight through the storm toward the destination", personality: "brave" },
        { text: "Ride the air currents for efficient travel", personality: "cautious" },
        { text: "Listen to the song of the wind and connect with it", personality: "emotional" },
      ],
      [
        { text: "Charge directly through the storm", personality: "brave" },
        { text: "Find the storm's weak point and navigate around it", personality: "cautious" },
        { text: "Fly instinctively toward the beam of light", personality: "curious" },
      ],
      [
        { text: "Pour all your strength into soaring as high as possible", personality: "brave" },
        { text: "Feel the sky's meaning in your heart and accept it", personality: "emotional" },
        { text: "Read the pattern of the wings of light and synchronize", personality: "cautious" },
      ],
    ],
    endings: {
      success: `You have reached the edge of the sky.\n\nAt the highest point of {world}, the wind whispers your name. The freedom of {kw0} becomes your wings, forever with you.\n\n"The sky has no limits. Neither do your wings."\n\n\u{1F31F} Adventure Complete!`,
      partial: `You flew high, but could not reach the very top.\n\nYou touch down softly on the mid-slopes of {world}. The wind of {kw0} still pushes at your back.\n\n"Next time, you will fly even higher."\n\n\u2B50 Partial Success`,
      fail: `The wind was too fierce.\n\nBlown away from {world}, you land on a soft cloud. Your wings rest for now, but the sky of {kw0} always awaits your return.\n\n"Resting is also part of flight."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  cosmic: {
    scenes: [
      `You open your eyes and find yourself floating in the midst of {world}.\n\n{mood} light sparkles in every direction as {el0} rotates slowly in zero gravity. The energy of {kw0} shines like a star, orbiting around you.\n\nYour guardian {tone} gazes at the stars.`,
      `Crossing through the nebula, you venture deeper into space.\n\n{el1} draws closer as the energy of {kw1} pulses toward you in waves. {emotion} blends with the silence of the cosmos.\n\nThen, {conflict}.`,
      `Spacetime begins to warp!\n\n{conflict}. {kw0} and {kw2} blaze with light at the boundary between dimensions. As the laws of the universe fracture, an ancient message echoes through the void.\n\nHow will you respond to this message?`,
      `You have reached the center of the universe.\n\nAt the deepest point of {world}, {el0} and {el1} merge into a single star, unveiling the secret of the cosmos. You stand at the end of this journey that began with {kw0}.\n\nThis is the choice of eternity.`,
    ],
    choices: [
      [
        { text: "Rocket straight toward the starlight", personality: "brave" },
        { text: "Observe the arrangement of stars and calculate a course", personality: "cautious" },
        { text: "Follow the most mysterious light to explore", personality: "curious" },
      ],
      [
        { text: "Push forward against the energy waves", personality: "brave" },
        { text: "Analyze the frequency of the waves and adapt", personality: "cautious" },
        { text: "Listen to your inner voice within the cosmic silence", personality: "emotional" },
      ],
      [
        { text: "Break through the dimensional boundary and press on", personality: "brave" },
        { text: "Attempt to decode the pattern of the message", personality: "cautious" },
        { text: "Open your heart to the ancient message and respond", personality: "emotional" },
      ],
      [
        { text: "Surge toward the heart of the universe with everything you have", personality: "brave" },
        { text: "Commune with the cosmic secret and become one with it", personality: "emotional" },
        { text: "Analyze the star's structure to unravel the secret", personality: "cautious" },
      ],
    ],
    endings: {
      success: `The universe has opened its secrets to you.\n\nAt the center of {world}, starlight is engraved upon your memory. The meaning of {kw0} unfolds across your mind like a galaxy.\n\n"The universe is part of you, and you are part of the universe."\n\n\u{1F31F} Adventure Complete!`,
      partial: `You understood part of the cosmos, but the whole remains beyond reach.\n\nReturning from {world}, the light of {kw0} still lingers in your memory.\n\n"The stars give their answers to those who are patient."\n\n\u2B50 Partial Success`,
      fail: `The power of the cosmos was too vast.\n\nPushed to the edge of {world}, the starlight still illuminates your path. The riddle of {kw0} awaits your next voyage.\n\n"The universe does not rush."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  slice_of_life: {
    scenes: [
      `You open your eyes and find yourself sitting in {world}.\n\nIn a {mood} atmosphere, {el0} catches your eye. A familiar scent of {kw0} drifts from somewhere. It feels warm yet strangely unfamiliar.\n\nYour guardian {tone} surveys the surroundings.`,
      `You are walking down a street that feels both familiar and foreign.\n\n{el1} is visible across the way, and a scene reminiscent of {kw1} flashes before you. {emotion} tugs gently at your heart.\n\nThen, {conflict}.`,
      `Something unexpected unfolds!\n\n{conflict}. Memories of {kw0} and {kw2} blur together, leaving you disoriented.\n\nYet you sense the warm gazes of the people around you. How will you navigate this moment?`,
      `Everything converges into a single moment.\n\nIn the center of {world}, {el0} and {el1} blend together, stirring a precious memory you had forgotten. It is time to realize the true meaning of {kw0}.`,
    ],
    choices: [
      [
        { text: "Trust the familiar feeling and follow the path", personality: "brave" },
        { text: "Look around slowly and search for clues", personality: "cautious" },
        { text: "Follow the sounds coming from an unfamiliar alley", personality: "curious" },
      ],
      [
        { text: "Run toward the scene from your memory", personality: "brave" },
        { text: "Calmly retrace the fleeting memory", personality: "cautious" },
        { text: "Let yourself sink into the memory with honest emotion", personality: "emotional" },
      ],
      [
        { text: "Take charge confidently and resolve the situation", personality: "brave" },
        { text: "Untangle the situation step by step", personality: "cautious" },
        { text: "Ask the people around you for help with genuine sincerity", personality: "emotional" },
      ],
      [
        { text: "Rush toward the precious memory", personality: "brave" },
        { text: "Accept the meaning of the memory deep in your heart", personality: "emotional" },
        { text: "Piece the fragments of memory together logically", personality: "cautious" },
      ],
    ],
    endings: {
      success: `You have reclaimed something precious you had forgotten.\n\nYour time in {world} concludes in warm light. The memory of {kw0} remains in your heart like a gift.\n\n"Never forget the preciousness of everyday life."\n\n\u{1F31F} Adventure Complete!`,
      partial: `You recalled part of the memory, but it is not complete.\n\nThe scenery of {world} slowly fades, yet the warmth of {kw0} lingers in your heart.\n\n"Memories always find their way back."\n\n\u2B50 Partial Success`,
      fail: `The memories scattered like mist.\n\nYou returned from {world}, but the exact image of {kw0} eludes you. Still, the warmth you felt remains.\n\n"You will meet again next time."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  mystery: {
    scenes: [
      `You open your eyes and find yourself at the entrance of {world}.\n\nA {mood} atmosphere hangs in the air, and {el0} lies positioned suspiciously. A clue connected to {kw0} is hidden here somewhere.\n\nYour guardian {tone} examines the traces nearby.`,
      `You have discovered the first clue.\n\nA marking related to {kw1} is found at {el1}. {emotion} surges within you, but you must remain rational.\n\nHowever, {conflict}. You must act before the clue vanishes.`,
      `The riddle deepens!\n\nThe clues of {kw0}, {kw1}, and {kw2} begin to connect with each other. {conflict} lies at the heart of the entire puzzle.\n\nSomeone is trying to conceal this secret. You must press toward the truth.`,
      `All clues point to a single answer.\n\nIn the deepest chamber of {world}, {el0} and {el1} form the final puzzle. The true secret of {kw0} is about to be revealed.\n\nHow will you use the last clue?`,
    ],
    choices: [
      [
        { text: "Trust your instincts and investigate the most suspicious spot", personality: "brave" },
        { text: "Systematically collect and analyze every trace", personality: "cautious" },
        { text: "Search for what seems like a hidden passage", personality: "curious" },
      ],
      [
        { text: "No time to waste \u2014 seize the clue immediately", personality: "brave" },
        { text: "Verify the authenticity of the clue first", personality: "cautious" },
        { text: "Focus on the emotions the clue evokes", personality: "emotional" },
      ],
      [
        { text: "Track down whoever is hiding the secret", personality: "brave" },
        { text: "Logically deduce the connections between the clues", personality: "cautious" },
        { text: "Fill in the gaps of the puzzle with intuition", personality: "curious" },
      ],
      [
        { text: "Force the puzzle to completion", personality: "brave" },
        { text: "Feel and understand the secret's meaning with your heart", personality: "emotional" },
        { text: "Derive the final answer through logical reasoning", personality: "cautious" },
      ],
    ],
    endings: {
      success: `The mystery is solved!\n\nThe secret of {world} is revealed, and the true meaning of {kw0} comes to light. Every clue completes a single story.\n\n"Truth reveals itself to those who seek it."\n\n\u{1F31F} Adventure Complete!`,
      partial: `Some riddles were solved, but missing pieces remain.\n\nYou uncovered part of {world}'s secret. The clue of {kw0} will be the key to your next investigation.\n\n"Every riddle has an answer."\n\n\u2B50 Partial Success`,
      fail: `The clues have vanished.\n\nThe secret of {world} is buried in darkness once more. But the memory of {kw0} remains as a thread to follow.\n\n"Riddles wait for the patient."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  adventure: {
    scenes: [
      `You open your eyes and find yourself at the entrance of {world}.\n\nA {mood} energy makes your heart race as {el0} stands imposingly ahead. The power of {kw0} stirs a battle spirit within you.\n\nYour guardian {tone} raises a weapon.`,
      `Past the first barrier, you push deeper in.\n\nYou reach a zone guarded by {el1}. Traces of {kw1} are scattered everywhere, and {emotion} awakens your fighting instincts.\n\nThen, {conflict}!`,
      `A formidable foe appears!\n\nA being wielding the power of {kw0} and {kw2} blocks your path. {conflict}. The outcome of this battle will decide the fate of your adventure.\n\nEverything you have experienced is put to the test.`,
      `You face the final boss.\n\nIn the deepest reaches of {world}, an ultimate entity that has absorbed the power of both {el0} and {el1} awaits. This is the last battle of the adventure that began with {kw0}.\n\nIt is time to give it everything!`,
    ],
    choices: [
      [
        { text: "Charge head-on with a battle cry", personality: "brave" },
        { text: "Assess the terrain and form a strategy", personality: "cautious" },
        { text: "Flank the enemy through a hidden path", personality: "curious" },
      ],
      [
        { text: "Strike the enemy first", personality: "brave" },
        { text: "Observe the enemy's attack patterns and counter", personality: "cautious" },
        { text: "Attempt to communicate with the enemy to understand their intent", personality: "emotional" },
      ],
      [
        { text: "Go all out in a head-to-head clash", personality: "brave" },
        { text: "Target the enemy's weakness for an efficient fight", personality: "cautious" },
        { text: "Turn the situation around with an unexpected move", personality: "curious" },
      ],
      [
        { text: "Deliver a blow that surpasses your limits", personality: "brave" },
        { text: "Reach out to the ultimate being and seek reconciliation", personality: "emotional" },
        { text: "Execute a flawless strategy built from everything you have learned", personality: "cautious" },
      ],
    ],
    endings: {
      success: `A glorious victory!\n\nYou defeated the forces of {world}, and the treasure of {kw0} is now yours. The name of a hero is carved into this world.\n\n"Brave warrior, your legend begins now."\n\n\u{1F31F} Adventure Complete!`,
      partial: `You survived the battle, but it was not a total victory.\n\nYou returned from {world}. The experience of fighting {kw0} has made you stronger.\n\n"If you were not defeated, that is a victory in itself."\n\n\u2B50 Partial Success`,
      fail: `You were pushed back by a powerful foe.\n\nYou retreated from {world}, but the lessons of battle remain. Next time, you will know how to exploit the weakness of {kw0}.\n\n"A true warrior rises from defeat."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },

  fantasy: {
    scenes: [
      `You open your eyes and find yourself standing in {world}.\n\n{mood} magical energy flows through the air as {el0} radiates a wondrous glow. {kw0} swirls around you like a spell, beckoning you forward.\n\nYour guardian {tone} senses the flow of magic.`,
      `Following the path of magic, you venture deeper.\n\n{el1} appears, performing an arcane dance. The mana of {kw1} fills the air as {emotion} blooms alongside the magic.\n\nBut then, {conflict}.`,
      `The balance of magic begins to collapse!\n\n{conflict}. The mana of {kw0} and {kw2} clash, producing unpredictable phenomena.\n\nOnly your choices can restore order to this chaos.`,
      `You have reached the heart of magic.\n\nIn the most mystical place of {world}, {el0} and {el1} form a grand arcane circle. It is time to speak the final incantation of this magical tale that began with {kw0}.`,
    ],
    choices: [
      [
        { text: "Walk confidently toward the magical light", personality: "brave" },
        { text: "Observe the pattern of the magic and approach carefully", personality: "cautious" },
        { text: "Follow the most beautiful trail of magical light", personality: "curious" },
      ],
      [
        { text: "Absorb the wave of mana directly into your body", personality: "brave" },
        { text: "Analyze the flow of mana and try to control it", personality: "cautious" },
        { text: "Bond with the magical being and become friends", personality: "emotional" },
      ],
      [
        { text: "Leap into the chaos and restore the balance", personality: "brave" },
        { text: "Identify the principle of the magical collision and mediate", personality: "cautious" },
        { text: "Infuse your own emotions into the magic to harmonize it", personality: "emotional" },
      ],
      [
        { text: "Channel all your mana to activate the arcane circle", personality: "brave" },
        { text: "Understand the meaning of the magic with your heart and accept it", personality: "emotional" },
        { text: "Interpret the structure of the arcane circle and complete it", personality: "cautious" },
      ],
    ],
    endings: {
      success: `The magic is complete!\n\nPeace returns to {world} as the magic of {kw0} wraps the world in radiant light. You have become the true mage of this realm.\n\n"Magic empowers those who believe."\n\n\u{1F31F} Adventure Complete!`,
      partial: `The magic activated, but incompletely.\n\nLight returned only to parts of {world}. The mana of {kw0} is not yet whole, but it is a promising start.\n\n"Even imperfect magic is still magic."\n\n\u2B50 Partial Success`,
      fail: `The magic dissipated.\n\nThe magic of {world} has weakened, but it has not vanished. The mana of {kw0} sleeps, waiting for the next opportunity.\n\n"Magic never truly disappears. It will return."\n\n\u{1F4AB} Try Again Next Time!`,
    },
  },
};

// ============================================================
// English Item Pool
// ============================================================

const ITEM_POOL_EN: Record<"rare" | "common" | "fragment", ItemTemplate[]> = {
  rare: [
    { name: "Star Necklace", category: "accessory", rarity: "rare", icon: "\u2B50", description: "A mystical necklace imbued with starlight" },
    { name: "Moonlight Cloak", category: "accessory", rarity: "rare", icon: "\u{1F319}", description: "A cloak that shimmers with soft moonlight" },
    { name: "Dreamweave Earrings", category: "accessory", rarity: "rare", icon: "\u{1F4AB}", description: "Earrings that resonate with dream waves" },
    { name: "Rainbow Bracelet", category: "accessory", rarity: "rare", icon: "\u{1F308}", description: "A bracelet that gleams in seven colors" },
    { name: "Dream Crystal", category: "artifact", rarity: "rare", icon: "\u{1F48E}", description: "A crystal found only in the deepest dreams" },
    { name: "Rainbow Key", category: "artifact", rarity: "rare", icon: "\u{1F511}", description: "A key that can open a door somewhere" },
    { name: "Ancient Scroll", category: "artifact", rarity: "legendary", icon: "\u{1F4DC}", description: "A scroll inscribed in a forgotten language" },
    { name: "Hourglass of Time", category: "artifact", rarity: "legendary", icon: "\u23F3", description: "An hourglass in which time seems to stand still" },
  ],
  common: [
    { name: "Silver Feather", category: "accessory", rarity: "common", icon: "\u{1FAB6}", description: "A silver feather fallen from the sky" },
    { name: "Bottle of Stardust", category: "accessory", rarity: "common", icon: "\u2728", description: "A small glass vial filled with stardust" },
    { name: "Glowing Pebble", category: "artifact", rarity: "common", icon: "\u{1FAA8}", description: "A pebble that emits a faint glow" },
    { name: "Dream Shard", category: "artifact", rarity: "common", icon: "\u{1F9E9}", description: "A small fragment that broke free from a dream" },
  ],
  fragment: [
    { name: "Hazy Memory Fragment", category: "fragment", rarity: "common", icon: "\u{1F32B}\uFE0F", description: "A fragment of memory that glows faintly" },
    { name: "Broken Star Shard", category: "fragment", rarity: "common", icon: "\u{1F4A5}", description: "A tiny shard from a shattered star" },
    { name: "Fading Mist", category: "fragment", rarity: "common", icon: "\u{1F301}", description: "A wisp of mist that dissolves in your hands" },
  ],
};

// --- Helper: fill template variables ---
function fillTemplate(
  template: string,
  analysis: DreamAnalysis,
  personality: Personality,
  language: string = "ko"
): string {
  const { worldSeed, keywords, emotions } = analysis;
  const tones = language === "en" ? PERSONALITY_TONES_EN : PERSONALITY_TONES;
  const tone = tones[personality];

  const fallbackKw = language === "en" ? "dream" : "\uAFD8";
  const fallbackEl0 = language === "en" ? "a mysterious being" : "\uC2E0\uBE44\uB85C\uC6B4 \uC874\uC7AC";
  const fallbackEl1 = language === "en" ? "the unknown" : "\uC54C \uC218 \uC5C6\uB294 \uAC83";
  const fallbackEmotion = language === "en" ? "a strange feeling" : "\uBB18\uD55C \uAC10\uC815";

  const kw = (i: number) => keywords[i] || keywords[0] || fallbackKw;

  return template
    .replace(/\{world\}/g, worldSeed.worldType)
    .replace(/\{el0\}/g, worldSeed.elements[0] || fallbackEl0)
    .replace(/\{el1\}/g, worldSeed.elements[1] || worldSeed.elements[0] || fallbackEl1)
    .replace(/\{mood\}/g, worldSeed.mood)
    .replace(/\{conflict\}/g, worldSeed.conflict)
    .replace(/\{kw0\}/g, kw(0))
    .replace(/\{kw1\}/g, kw(1))
    .replace(/\{kw2\}/g, kw(2))
    .replace(/\{kw3\}/g, kw(3))
    .replace(/\{emotion\}/g, emotions[0]?.name || fallbackEmotion)
    .replace(/\{tone\}/g, tone.prefix);
}

// ============================================================
// Public API
// ============================================================

export function generateInitialScenes(
  analysis: DreamAnalysis,
  personality: Personality,
  language: string = "ko"
): AdventureScene[] {
  const narratives = language === "en" ? NARRATIVES_EN : NARRATIVES;
  const arc = narratives[analysis.dreamType];

  const storyScenes: AdventureScene[] = arc.scenes.map((text, i) => ({
    id: i,
    text: fillTemplate(text, analysis, personality, language),
    choices: arc.choices[i].map((c, j) => ({
      id: `${i}${String.fromCharCode(97 + j)}`, // "0a", "0b", "0c", ...
      text: c.personality === personality ? `\u2728 ${c.text}` : c.text,
      personality: c.personality,
    })),
  }));

  const endings: AdventureScene[] = [
    {
      id: 4,
      text: fillTemplate(arc.endings.success, analysis, personality, language),
      choices: [],
      isEnding: true,
      result: "success" as AdventureResult,
    },
    {
      id: 5,
      text: fillTemplate(arc.endings.partial, analysis, personality, language),
      choices: [],
      isEnding: true,
      result: "partial" as AdventureResult,
    },
    {
      id: 6,
      text: fillTemplate(arc.endings.fail, analysis, personality, language),
      choices: [],
      isEnding: true,
      result: "fail" as AdventureResult,
    },
  ];

  return [...storyScenes, ...endings];
}

export function getNextSceneId(
  currentSceneId: number,
  choiceId: string,
  personality: Personality
): number {
  // Branching: matching personality gives +1 score point
  // Scene 3 (final): accumulated alignment determines ending
  // But since we don't track cumulative score here, we use the final choice:
  //   a (first option, usually brave)  → success
  //   b (second option, usually cautious/emotional) → partial
  //   c (third option) → success (reward curiosity)

  if (currentSceneId < 3) {
    return currentSceneId + 1;
  }

  // Final scene branching
  const choiceLetter = choiceId.charAt(choiceId.length - 1);
  if (choiceLetter === "a") return 4; // success
  if (choiceLetter === "b") return 5; // partial
  return 4; // c → success
}

export function calculateRewards(
  result: AdventureResult,
  adventureId: string,
  language: string = "ko"
): {
  xp: number;
  items: Item[];
  title?: string;
} {
  switch (result) {
    case "success":
      return {
        xp: 100,
        items: [generateItem("rare", adventureId, language)],
        title: Math.random() > 0.7 ? generateTitle(language) : undefined,
      };
    case "partial":
      return {
        xp: 60,
        items: [generateItem("common", adventureId, language)],
      };
    case "fail":
      return {
        xp: 30,
        items: [generateItem("fragment", adventureId, language)],
      };
  }
}

function generateItem(
  tier: "rare" | "common" | "fragment",
  adventureId: string,
  language: string = "ko"
): Item {
  const pool = language === "en" ? ITEM_POOL_EN[tier] : ITEM_POOL[tier];
  const template = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: crypto.randomUUID(),
    name: template.name,
    category: template.category,
    rarity: template.rarity,
    icon: template.icon,
    description: template.description,
    obtainedAt: new Date().toISOString(),
    adventureId,
  };
}

function generateTitle(language: string = "ko"): string {
  if (language === "en") {
    const titles = [
      "Dreamwalker",
      "Starlight Voyager",
      "Deep Sea Explorer",
      "Sky Wanderer",
      "Shadow Conqueror",
      "Secret Decoder",
    ];
    return titles[Math.floor(Math.random() * titles.length)];
  }

  const titles = [
    "\uAFD8\uC744 \uAC78\uB294 \uC790",
    "\uBCC4\uBE5B \uC5EC\uD589\uC790",
    "\uC2EC\uD574 \uD0D0\uD5D8\uAC00",
    "\uD558\uB298\uC758 \uBC29\uB791\uC790",
    "\uADF8\uB9BC\uC790 \uC815\uBCF5\uC790",
    "\uBE44\uBC00 \uD574\uB3C5\uC790",
  ];
  return titles[Math.floor(Math.random() * titles.length)];
}
