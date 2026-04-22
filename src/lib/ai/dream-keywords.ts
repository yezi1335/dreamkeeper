import type { DreamType } from "@/types";

// Dream type keyword dictionary
// Organized by semantic category with weighted scoring
// core (weight 3): exclusive keywords for this type
// entity (weight 3): characters, creatures, objects
// action (weight 2): verb stems (Korean conjugation: stem matches all forms)
// atmosphere (weight 1): locations, mood, sensory — may overlap across types

export interface KeywordEntry {
  type: DreamType;
  category: "core" | "entity" | "action" | "atmosphere";
  pattern: RegExp;
}

export const DREAM_KEYWORDS: KeywordEntry[] = [
  // ============================================================
  // HORROR — 공포, 위험, 위협
  // ============================================================
  // core (w3)
  { type: "horror", category: "core", pattern: /무서|공포|귀신|악몽|어둠|괴물|유령|좀비|악령|저주|흉|잔혹|끔찍|소름|섬뜩/ },
  // entity (w3)
  { type: "horror", category: "entity", pattern: /뱀|독사|거미|벌레|쥐|늑대|박쥐|시체|해골|괴수|살인|범인|칼날|도끼|흡혈귀|괴한|도깨비|가면|인형|그림자/ },
  // action (w2)
  { type: "horror", category: "action", pattern: /물리|물렸|쫓기|쫓아|쫓겨|도망|비명|죽|쓰러|사라지|함정|찔리|잡히|떨리|울부짖|습격|깨물|할퀴|질식|매달|으르렁|부서|무너|폭발/ },
  // atmosphere (w1)
  { type: "horror", category: "atmosphere", pattern: /위험|피가|피를|상처|독|공격|화재|불길|불꽃|연기|안개|캄캄|으스스|지하|폐허|묘지|감옥|어두운|밤중|새벽|비바람|천둥|벼락/ },

  // ============================================================
  // AQUATIC — 수중, 물, 바다
  // ============================================================
  // core (w3)
  { type: "aquatic", category: "core", pattern: /바다|수영|파도|잠수|해저|심해|대양|해변|해안/ },
  // entity (w3)
  { type: "aquatic", category: "entity", pattern: /고래|물고기|산호|조개|상어|돌고래|해파리|거북이|오징어|인어|문어|가재|새우|불가사리|해마|펭귄/ },
  // action (w2)
  { type: "aquatic", category: "action", pattern: /잠기|빠지|빠져|헤엄|떠오르|가라앉|익사|항해|노를|잠겨|표류|떠내려|건너|물놀이|다이빙|서핑/ },
  // atmosphere (w1)
  { type: "aquatic", category: "atmosphere", pattern: /강물|호수|연못|개울|폭포|늪|물속|물결|파랑|젖|축축|물방울|깊은물|수면|해류|조류|갯벌|모래사장|등대|부두|항구/ },

  // ============================================================
  // FLIGHT — 비행, 하늘, 떨어짐
  // ============================================================
  // core (w3)
  { type: "flight", category: "core", pattern: /하늘|비행|날아|구름|날개|비행기|활공/ },
  // entity (w3)
  { type: "flight", category: "entity", pattern: /새|독수리|헬리콥터|풍선|연|나비|천사|참새|까마귀|갈매기|학|매|열기구|비행선|글라이더|패러글라이딩/ },
  // action (w2)
  { type: "flight", category: "action", pattern: /날아가|떠오르|솟아|착지|뛰어내리|추락|떨어져|미끄러지|내려다|올라가|부양|선회|급강하|급상승|치솟/ },
  // atmosphere (w1)
  { type: "flight", category: "atmosphere", pattern: /높이|절벽|낙하|점프|공중|바람|가볍|둥둥|허공|창공|광활|꼭대기|옥상|지붕|탑|빌딩위|산꼭대기|고도|상공/ },

  // ============================================================
  // COSMIC — 우주, 별, 행성
  // ============================================================
  // core (w3)
  { type: "cosmic", category: "core", pattern: /우주|행성|은하|성운|외계|블랙홀|빅뱅/ },
  // entity (w3)
  { type: "cosmic", category: "entity", pattern: /로켓|위성|UFO|외계인|우주선|혜성|유성|운석|소행성|우주비행사|안드로메다|화성|목성|토성|금성|수성|지구/ },
  // action (w2)
  { type: "cosmic", category: "action", pattern: /떠다니|탐사|발사|궤도|충돌|관측|착륙|도킹|워프|순간이동|텔레포트/ },
  // atmosphere (w1)
  { type: "cosmic", category: "atmosphere", pattern: /별빛|달빛|밤하늘|무중력|진공|차원|시공간|무한|광활|천문|천체|광년|성좌|오로라|일식|월식|크레이터/ },

  // ============================================================
  // SLICE_OF_LIFE — 일상, 가족, 학교, 직장
  // ============================================================
  // core (w3)
  { type: "slice_of_life", category: "core", pattern: /학교|직장|회사|일상|출근|퇴근|등교|하교/ },
  // entity (w3)
  { type: "slice_of_life", category: "entity", pattern: /엄마|아빠|동생|형|누나|언니|오빠|할머니|할아버지|선생님|동료|반장|사장|부장|과장|이웃|후배|선배|아기|강아지|고양이/ },
  // action (w2)
  { type: "slice_of_life", category: "action", pattern: /공부|시험|요리|청소|운동|전화|쇼핑|세수|양치|빨래|다림질|설거지|장보|산책|조깅|출퇴근|회의|발표|수업|졸업|입학/ },
  // atmosphere (w1)
  { type: "slice_of_life", category: "atmosphere", pattern: /버스|지하철|택시|병원|마트|카페|식당|공원|교실|사무실|집|방|거실|부엌|화장실|아침|저녁|주말|휴일|명절|생일|결혼|약속|가족|친구/ },

  // ============================================================
  // MYSTERY — 미스터리, 수수께끼, 추리
  // ============================================================
  // core (w3)
  { type: "mystery", category: "core", pattern: /미로|퍼즐|비밀|수수께끼|단서|미스터리|불가사의/ },
  // entity (w3)
  { type: "mystery", category: "entity", pattern: /탐정|범인|증거|용의자|피해자|목격자|경찰|형사|스파이|첩보|암살자|의뢰인/ },
  // action (w2)
  { type: "mystery", category: "action", pattern: /숨겨|감춰|추리|조사|발견|해독|추적|밝혀|감시|잠입|미행|도청|해킹|풀어|탈출|열어/ },
  // atmosphere (w1)
  { type: "mystery", category: "atmosphere", pattern: /열쇠|암호|지도|수상한|의문|실종|의심|밀실|금고|봉투|편지|일기장|서류|사진|CCTV|흔적|발자국|지문|거울|복도|다락방|지하실/ },

  // ============================================================
  // ADVENTURE — 모험, 전투, 탐험
  // ============================================================
  // core (w3)
  { type: "adventure", category: "core", pattern: /전투|모험|탐험|보물|던전|퀘스트|원정/ },
  // entity (w3)
  { type: "adventure", category: "entity", pattern: /용사|몬스터|마왕|보스|적|기사|해적|해적선|닌자|검사|궁수|전사|도적|오크|고블린|트롤|늑대인간/ },
  // action (w2)
  { type: "adventure", category: "action", pattern: /싸우|싸워|달리|뛰어|베어|찌르|막아|피하|방어|승리|패배|도전|정복|약탈|구출|구해|사냥|추격|격파|처치/ },
  // atmosphere (w1)
  { type: "adventure", category: "atmosphere", pattern: /동굴|영웅|위기|대결|결투|전쟁|승부|폐허|보물상자|칼|활|방패|갑옷|무기|투구|횃불|지도|나침반|배낭|야영|캠프|정글/ },

  // ============================================================
  // FANTASY — 판타지, 마법, 신비
  // ============================================================
  // core (w3)
  { type: "fantasy", category: "core", pattern: /마법|요정|신비|환상|마력|주문|마법진|룬/ },
  // entity (w3)
  { type: "fantasy", category: "entity", pattern: /마녀|마법사|유니콘|엘프|난쟁이|왕|공주|왕자|정령|페가수스|피닉스|그리핀|켄타우로스|세이렌|트레이트|드워프|호빗/ },
  // action (w2)
  { type: "fantasy", category: "action", pattern: /변신|소환|진화|빛나|흩날리|나타나|사라져|부활|봉인|해방|축복|저주를|각성|강림|예언|점술/ },
  // atmosphere (w1)
  { type: "fantasy", category: "atmosphere", pattern: /숲|나무|꽃|정원|자연|동물|왕국|마을|신전|크리스탈|수정|보석|탑|왕관|지팡이|물약|두루마리|고서|제단|빛줄기|무지개|안개숲|요술/ },
];

// Category → weight mapping
export const CATEGORY_WEIGHTS: Record<KeywordEntry["category"], number> = {
  core: 3,
  entity: 3,
  action: 2,
  atmosphere: 1,
};
