import { NextRequest, NextResponse } from "next/server";

// Dream Analysis API Route
// Currently uses mock analysis; ready for Claude API integration
// Set ANTHROPIC_API_KEY in .env.local to enable real AI analysis

export async function POST(req: NextRequest) {
  try {
    const { content, language = "ko" } = await req.json();

    if (!content || typeof content !== "string" || content.trim().length < 10) {
      return NextResponse.json(
        { error: "꿈 내용은 최소 10자 이상이어야 합니다." },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (apiKey) {
      // Real Claude API analysis
      const { default: Anthropic } = await import("@anthropic-ai/sdk");
      const client = new Anthropic({ apiKey });

      const message = await client.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 1024,
        system: `당신은 꿈 분석 전문가입니다. 사용자의 꿈 내용을 분석하여 다음 JSON 형식으로 응답하세요:
{
  "keywords": ["키워드1", "키워드2", ...],  // 3~7개
  "emotions": [{"name": "감정명", "intensity": 숫자}],  // 1~3개, intensity는 0~100
  "interpretation": "심리학적 해석 2~3문장",
  "dreamType": "adventure|horror|fantasy|slice_of_life|flight|aquatic|cosmic|mystery",
  "worldSeed": {
    "worldType": "꿈 세계 이름",
    "elements": ["요소1", "요소2"],
    "mood": "분위기 설명",
    "conflict": "갈등 요소"
  },
  "title": "꿈 제목 (짧고 시적으로)"
}
JSON만 응답하세요. 다른 텍스트를 포함하지 마세요.`,
        messages: [{ role: "user", content: `다음 꿈을 분석해주세요:\n\n${content}` }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      const analysis = JSON.parse(text);
      return NextResponse.json(analysis);
    }

    // Fallback: mock analysis (imported dynamically to keep bundle small)
    const { mockAnalyzeDream } = await import("@/lib/ai/analyze-dream");
    const analysis = mockAnalyzeDream(content, language);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Dream analysis error:", error);
    return NextResponse.json(
      { error: "꿈 분석 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
