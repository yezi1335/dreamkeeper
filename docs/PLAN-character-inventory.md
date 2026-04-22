# Character Inventory & Edit System

> 아이템 인벤토리, 캐릭터 편집, 아이템 장착 기능

**Version**: 1.0.0
**Date**: 2026-04-17
**Status**: Draft
**Complexity**: MODERATE (1 phase, 신규 파일 2개 + 기존 파일 수정)

---

## 1. Problem Statement

### 현재 문제
1. **아이템 확인 불가**: 모험 완료 시 아이템을 획득하지만, 이를 확인할 수 있는 인벤토리 UI가 없음
2. **캐릭터 수정 불가**: 온보딩에서 캐릭터를 생성한 후 외형을 변경할 방법이 없음 (초기화만 가능)
3. **아이템 장착 미구현**: `Character.equippedItems: string[]`가 타입에 존재하지만 사용되지 않음
4. **아이템이 단순 문자열**: 아이템에 카테고리, 희귀도, 아이콘 등 메타데이터가 없어 인벤토리 표시 불가

### 사용자 기대
- 프로필 페이지에서 보유 아이템 목록을 확인하고 장착/해제
- 캐릭터 외형 (종족 제외)을 수정 가능
- 장착 중인 아이템이 캐릭터 카드에 표시됨

---

## 2. Solution Design

### 2.1 아이템 타입 시스템

```typescript
// types/index.ts 추가
export type ItemCategory = "accessory" | "artifact" | "fragment";
export type ItemRarity = "common" | "rare" | "legendary";

export interface Item {
  id: string;            // 고유 ID (UUID)
  name: string;          // 표시 이름
  category: ItemCategory;
  rarity: ItemRarity;
  icon: string;          // 이모지
  description: string;   // 한 줄 설명
  obtainedAt: string;    // ISO timestamp
  adventureId: string;   // 획득한 모험 ID
}
```

아이템 풀은 `generate-adventure.ts`의 기존 문자열 배열을 구조화된 객체로 교체:

| 카테고리 | 설명 | 예시 |
|----------|------|------|
| accessory | 장착 가능한 장식 아이템 | 별의 목걸이, 달빛 망토 |
| artifact | 수집품 (장착 불가, 기록용) | 꿈의 결정, 무지개 열쇠, 고대의 두루마리 |
| fragment | 실패/부분성공 시 획득하는 파편 | 흐린 기억 조각, 부서진 별 파편 |

### 2.2 Character Store 확장

```typescript
// character-store.ts 추가
inventory: Item[];
equippedItemIds: string[];  // 장착 아이템 ID 배열 (최대 3개)

addItem: (item: Item) => void;
equipItem: (itemId: string) => void;
unequipItem: (itemId: string) => void;
```

기존 `Character.equippedItems: string[]` 타입은 `equippedItemIds: string[]`로 리네이밍하여 실제 아이템 ID를 참조하도록 변경.

### 2.3 Profile Page 탭 구조

프로필 페이지에 3개 탭 추가:

```
┌────────────────────────────────┐
│ 내 캐릭터                       │
│                                │
│ [캐릭터] [인벤토리] [수정]       │  ← 탭
│                                │
│ ┌────────────────────────────┐ │
│ │  (현재 탭 내용)              │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

| 탭 | 내용 |
|----|------|
| **캐릭터** (기본) | 현재 프로필 페이지 내용 그대로 (캐릭터 카드 + 통계 + 칭호) |
| **인벤토리** | 보유 아이템 목록 (카테고리별 필터), 장착/해제 토글, 아이템 상세 |
| **수정** | 캐릭터 외형 변경 (표정, 머리, 색상, 닉네임) — 종족/성격은 변경 불가 |

### 2.4 인벤토리 탭 상세

```
┌─────────────────────────────────┐
│ [전체] [장신구] [유물] [파편]     │  ← 카테고리 필터
│                                  │
│ 장착 중 (2/3)                    │
│ ┌──────────────────────────────┐ │
│ │ ⭐ 별의 목걸이    [해제]      │ │
│ │ 🌙 달빛 망토      [해제]      │ │
│ │ ＋ 빈 슬롯                    │ │
│ └──────────────────────────────┘ │
│                                  │
│ 보유 아이템 (8)                   │
│ ┌──────────────────────────────┐ │
│ │ 💎 꿈의 결정        희귀      │ │
│ │ 🔑 무지개 열쇠      희귀      │ │
│ │ 🪶 은빛 깃털        일반      │ │
│ │ ...                           │ │
│ └──────────────────────────────┘ │
└─────────────────────────────────┘
```

- 장착 슬롯: 최대 3개, accessory 카테고리만 장착 가능
- 아이템 탭: 이름, 아이콘, 희귀도 배지, 획득 날짜
- 아이템 클릭: 인라인 확장으로 상세 정보 + 장착/해제 버튼
- 빈 인벤토리: "모험을 완료하면 아이템을 획득할 수 있어요!" 안내

### 2.5 캐릭터 수정 탭 상세

```
┌─────────────────────────────────┐
│ [캐릭터 프리뷰 - 실시간 반영]     │
│                                  │
│ 닉네임                           │
│ ┌──────────────────────────────┐ │
│ │ 수호자                        │ │
│ └──────────────────────────────┘ │
│                                  │
│ 표정                             │
│ [행복] [평온] [신남] ...          │
│                                  │
│ 머리 스타일                       │
│ [짧은] [긴] [곱슬] ...           │
│                                  │
│ 색상                             │
│ [●] [●] [●] [●] ...            │
│                                  │
│ ℹ️ 종족과 성격은 변경할 수 없습니다 │
│                                  │
│        [변경사항 저장]             │
└─────────────────────────────────┘
```

- 종족, 성격: 변경 불가 (고정 — 메시지로 안내)
- 표정, 머리, 색상, 닉네임: 자유롭게 변경
- 실시간 프리뷰: 변경 시 상단 캐릭터 즉시 반영
- 저장 버튼: `updateCharacter()` 호출

### 2.6 모험 완료 시 아이템 저장 흐름 변경

현재: `calculateRewards()` → `items: string[]` (문자열)
변경: `calculateRewards()` → `items: Item[]` (구조화된 객체)

```
모험 완료 → calculateRewards() → Item[] 생성
  → addItem(item) (character-store에 인벤토리 추가)
  → Adventure.rewards.items에 item.id 저장 (참조용)
```

**기존 데이터 호환**: Adventure.rewards.items가 string[]인 기존 데이터는 그대로 유지. 인벤토리는 character-store에 별도 관리되므로 기존 모험 데이터와 충돌 없음.

---

## 3. Implementation Roadmap

### Phase 1: Inventory & Edit (단일 Phase)

| # | Task | Description | Files |
|---|------|-------------|-------|
| 1 | 아이템 타입 추가 | `Item`, `ItemCategory`, `ItemRarity` 타입 정의, 아이템 상수 풀 | `types/index.ts` |
| 2 | Character Store 확장 | `inventory: Item[]`, `equippedItemIds`, `addItem`, `equipItem`, `unequipItem` 추가 | `stores/character-store.ts` |
| 3 | 아이템 생성 로직 변경 | `calculateRewards()`가 `Item[]` 반환, 아이템 풀 구조화 | `lib/ai/generate-adventure.ts` |
| 4 | Adventure page 연동 | 모험 완료 시 `addItem()` 호출, rewards UI에 아이템 상세 표시 | `dream/[id]/adventure/page.tsx` |
| 5 | Profile 탭 구조 | 프로필 페이지에 3탭 (캐릭터/인벤토리/수정) 레이아웃 | `profile/page.tsx` |
| 6 | 인벤토리 탭 UI | 카테고리 필터, 장착 슬롯, 아이템 목록, 장착/해제 | `profile/page.tsx` |
| 7 | 캐릭터 수정 탭 UI | 닉네임/표정/머리/색상 편집 + 실시간 프리뷰 + 저장 | `profile/page.tsx` |
| 8 | 빌드 검증 | `npm run build` 통과 | — |

---

## 4. 아이템 풀 상세

### accessory (장착 가능)

| 이름 | 희귀도 | 아이콘 | 설명 |
|------|--------|--------|------|
| 별의 목걸이 | rare | ⭐ | 별빛이 깃든 신비로운 목걸이 |
| 달빛 망토 | rare | 🌙 | 은은한 달빛으로 빛나는 망토 |
| 은빛 깃털 | common | 🪶 | 하늘에서 떨어진 은빛 깃털 |
| 별가루 병 | common | ✨ | 별가루가 담긴 작은 유리병 |
| 꿈결 귀걸이 | rare | 💫 | 꿈의 파동을 담은 귀걸이 |
| 무지개 팔찌 | rare | 🌈 | 일곱 빛깔로 빛나는 팔찌 |

### artifact (수집품)

| 이름 | 희귀도 | 아이콘 | 설명 |
|------|--------|--------|------|
| 꿈의 결정 | rare | 💎 | 깊은 꿈에서만 발견되는 결정체 |
| 무지개 열쇠 | rare | 🔑 | 어딘가의 문을 열 수 있는 열쇠 |
| 고대의 두루마리 | legendary | 📜 | 잊혀진 언어로 쓰인 두루마리 |
| 시간의 모래시계 | legendary | ⏳ | 시간이 멈춘 듯한 모래시계 |

### fragment (파편)

| 이름 | 희귀도 | 아이콘 | 설명 |
|------|--------|--------|------|
| 흐린 기억 조각 | common | 🌫️ | 흐릿하게 빛나는 기억의 조각 |
| 부서진 별 파편 | common | 💥 | 부서진 별의 작은 파편 |
| 사라지는 안개 | common | 🌁 | 손에서 스르르 사라지는 안개 |

---

## 5. 장착 효과 (시각적)

장착된 아이템은 캐릭터 카드에 시각적으로 표시:

```
┌─────────────────────────────┐
│  [캐릭터 프리뷰]              │
│                              │
│  닉네임                       │
│  ⭐🌙💫  ← 장착 아이콘 표시   │
│  꿈 초보자 · 용감한            │
└─────────────────────────────┘
```

- 캐릭터 카드 하단에 장착된 아이템 아이콘 나열
- 프로토타입 단계에서는 시각적 표시만 (실제 능력치 효과 없음)

---

## 6. Success Criteria

| 기준 | 목표 |
|------|------|
| 모험 완료 시 | 구조화된 Item 객체가 인벤토리에 추가됨 |
| 프로필 → 인벤토리 탭 | 보유 아이템 목록이 카테고리별로 표시됨 |
| 아이템 장착 | accessory를 장착하면 equippedItemIds에 추가 (최대 3개) |
| 아이템 해제 | 장착 해제 시 equippedItemIds에서 제거됨 |
| 캐릭터 수정 탭 | 닉네임/표정/머리/색상 변경 가능, 실시간 프리뷰 |
| 캐릭터 카드 | 장착 아이템 아이콘이 표시됨 |
| 빌드 | `npm run build` 통과 |

---

## Handoff

```json
{
  "skill": "da:plan",
  "status": "completed",
  "plan_file": "docs/PLAN-character-inventory.md",
  "requirements_file": null,
  "approval_status": "pending",
  "complexity_estimate": "MODERATE",
  "template_foundation": {
    "frontend_template": "none",
    "backend_template": "none",
    "strategy": "zero-base"
  },
  "phase_count": 1,
  "total_tasks": 8,
  "design_needed_phases": [1],
  "auto_style": "n/a",
  "auto_font": "n/a"
}
```
