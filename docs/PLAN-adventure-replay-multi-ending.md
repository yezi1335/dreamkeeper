# Adventure Replay & Multi-Ending System

> 모험 다시보기, 새로 모험하기, 멀티 엔딩 도감 기능

**Version**: 1.0.0
**Date**: 2026-04-17
**Status**: Draft
**Complexity**: MODERATE (1 phase, 기존 파일 수정 + 신규 1개)

---

## 1. Problem Statement

### 현재 문제
1. **"다시 보기" 버튼이 새 모험을 시작함**: `dream/[id]/page.tsx`에서 "다시 보기" 클릭 시 `/dream/{id}/adventure`로 이동하면 새 씬이 생성되어 기존 스토리를 볼 수 없음
2. **모험 1회 제한**: `Dream.adventureId`가 `string | null`로 하나의 모험만 저장. 같은 꿈으로 다른 선택을 해볼 수 없음
3. **멀티 엔딩 미지원**: 다른 선택으로 다른 결과를 얻어도 비교/열람 불가

### 사용자 기대
- "다시보기" → 이전에 선택했던 스토리를 처음부터 끝까지 읽기 모드로 재생
- "새로 모험하기" → 같은 꿈으로 새로운 선택지를 골라 다른 엔딩 도달
- 도감 카드에서 여러 엔딩을 탭으로 열람

---

## 2. Solution Design

### 2.1 데이터 모델 변경

```
// Before
Dream {
  adventureId: string | null  // 단일 모험
}

DreamCard {
  adventureResult: AdventureResult  // 단일 결과
}

// After
Dream {
  adventureIds: string[]  // 복수 모험 지원
}

DreamCard {
  adventureId: string              // 어떤 모험에서 생성됐는지
  adventureResult: AdventureResult
}
```

### 2.2 Adventure Page 모드 분리

| 모드 | URL | 동작 |
|------|-----|------|
| **play** (기본) | `/dream/{id}/adventure` | 새 모험. 씬 생성 → 선택지 클릭 → 결과 |
| **replay** | `/dream/{id}/adventure?mode=replay&adventureId={aid}` | 저장된 스토리를 읽기 전용으로 순서대로 표시. 선택지는 하이라이트만 (클릭 불가) |

### 2.3 Dream Detail Page CTA 변경

```
// Before: 모험 완료 시
"모험 완료!" + [다시 보기]  ← 새 모험이 시작됨

// After: 모험 완료 시
"모험 완료!" + [다시보기] [새로 모험하기]
  - 다시보기: ?mode=replay&adventureId={latest}
  - 새로 모험하기: 새 모험 시작 (play 모드)
  - 모험이 2회 이상이면 드롭다운으로 회차 선택 가능
```

### 2.4 Codex 카드 상세 → 멀티 엔딩 탭

도감에서 카드 클릭 시 이동하는 `/dream/{id}` 페이지에 **엔딩 탭** 추가:

```
┌─────────────────────────────────┐
│ 꿈 카드 상세                      │
│                                  │
│ [분석] [엔딩 모음]                 │  ← 탭 추가
│                                  │
│ ┌──────────────────────────────┐ │
│ │ 🏆 1회차 — 성공 엔딩          │ │
│ │ 선택: 용감하게 → 도전 → 승리   │ │
│ │                    [다시보기]  │ │
│ ├──────────────────────────────┤ │
│ │ 💀 2회차 — 실패 엔딩          │ │
│ │ 선택: 도망 → 회피 → 함정      │ │
│ │                    [다시보기]  │ │
│ └──────────────────────────────┘ │
└─────────────────────────────────┘
```

- 모험이 1회만이면 탭 미표시 (기존과 동일)
- 2회 이상이면 "엔딩 모음" 탭 활성화
- 각 회차: 결과 아이콘 + 선택 요약 + 다시보기 버튼

### 2.5 Store 변경

```typescript
// dream-store.ts 추가 메서드
getAdventuresByDreamId: (dreamId: string) => Adventure[]
getCardsByDreamId: (dreamId: string) => DreamCard[]
```

---

## 3. Implementation Roadmap

### Phase 1: Replay & Multi-Ending (단일 Phase)

| # | Task | Description | Files |
|---|------|-------------|-------|
| 1 | 타입 변경 | `Dream.adventureId` → `adventureIds: string[]`, `DreamCard`에 `adventureId` 추가 | `types/index.ts` |
| 2 | Store 마이그레이션 | 기존 `adventureId` → `adventureIds[]` 변환 로직, 새 쿼리 메서드 추가 | `stores/dream-store.ts` |
| 3 | Adventure page replay 모드 | `?mode=replay` 시 저장된 씬을 순서대로 자동 표시 (읽기 전용) | `dream/[id]/adventure/page.tsx` |
| 4 | Adventure page 복수 모험 | play 모드에서 완료 시 `adventureIds[]`에 push, 카드에 `adventureId` 기록 | `dream/[id]/adventure/page.tsx` |
| 5 | Dream detail CTA 분리 | "다시보기" + "새로 모험하기" 버튼 분리, 회차 선택 UI | `dream/[id]/page.tsx` |
| 6 | 꿈 상세 엔딩 모음 탭 | 모험 2회 이상 시 엔딩 탭 표시, 회차별 결과/선택 요약 + 다시보기 링크 | `dream/[id]/page.tsx` |
| 7 | Codex 연동 | 카드 클릭 → dream detail로 이동 시 멀티 엔딩 탭 자동 표시 | `codex/page.tsx` (minor) |

---

## 4. Replay Mode 상세 설계

### 자동 재생 플로우

```
[replay 시작] → scene[0] 타이핑 표시 → (자동) 2초 대기
  → 선택했던 choice 하이라이트 표시 → 1.5초 대기
  → scene[1] 타이핑 표시 → ... → 엔딩 씬 표시
  → "새로 모험하기" / "돌아가기" 버튼
```

- 타이핑 속도: 기존과 동일 (30ms/char), 탭하면 즉시 완료
- 선택지: 선택했던 것만 보라색 하이라이트, 나머지는 회색
- 선택지 클릭 불가 (읽기 전용)
- 하단에 진행 바 표시 (현재 씬 / 전체 씬)

### 데이터 소스

`Adventure.scenes` + `Adventure.choicesMade`를 조합:
- `scenes[i]`를 순서대로 표시
- `choicesMade[i]`로 해당 씬에서 선택한 choice를 식별

---

## 5. Migration Strategy

기존 데이터 호환:

```typescript
// dream-store.ts persist middleware의 migrate 옵션
// adventureId: string | null → adventureIds: string[]
migrate: (persisted) => {
  for (const dream of persisted.dreams) {
    if ('adventureId' in dream) {
      dream.adventureIds = dream.adventureId ? [dream.adventureId] : [];
      delete dream.adventureId;
    }
  }
  // DreamCard에 adventureId 필드 없는 경우 빈 문자열
  for (const card of persisted.cards) {
    if (!('adventureId' in card)) {
      card.adventureId = '';
    }
  }
}
```

---

## 6. Success Criteria

| 기준 | 목표 |
|------|------|
| "다시보기" 클릭 | 저장된 스토리가 읽기 전용으로 재생됨 |
| "새로 모험하기" 클릭 | 새 모험이 시작되고 adventureIds에 추가됨 |
| 2회 이상 모험 완료 시 | dream detail에 "엔딩 모음" 탭 표시 |
| 엔딩 모음 탭 | 회차별 결과 + 선택 요약 + 다시보기 링크 |
| 기존 데이터 | 마이그레이션으로 정상 동작 |
| 빌드 | `npm run build` 통과 |

---

## Handoff

```json
{
  "skill": "da:plan",
  "status": "completed",
  "plan_file": "docs/PLAN-adventure-replay-multi-ending.md",
  "requirements_file": null,
  "approval_status": "pending",
  "complexity_estimate": "MODERATE",
  "template_foundation": {
    "frontend_template": "none",
    "backend_template": "none",
    "strategy": "zero-base"
  },
  "phase_count": 1,
  "total_tasks": 7,
  "design_needed_phases": [1],
  "auto_style": "n/a",
  "auto_font": "n/a"
}
```
