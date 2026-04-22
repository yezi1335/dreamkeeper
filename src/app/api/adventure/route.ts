import { NextRequest, NextResponse } from "next/server";

// Adventure Generation API Route
// Currently uses mock generation; ready for Claude API streaming
// Set ANTHROPIC_API_KEY in .env.local to enable real AI adventure

export async function POST(req: NextRequest) {
  try {
    const { worldSeed, personality, currentScene, choiceId } = await req.json();

    if (!worldSeed) {
      return NextResponse.json(
        { error: "월드 시드가 필요합니다." },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (apiKey) {
      // Real Claude API with streaming (placeholder for production)
      const { default: Anthropic } = await import("@anthropic-ai/sdk");
      const client = new Anthropic({ apiKey });

      const sceneContext = currentScene !== undefined
        ? `현재 씬 ${currentScene}, 선택: ${choiceId}`
        : "첫 번째 씬";

      const message = await client.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 512,
        system: `당신은 텍스트 어드벤처 스토리 작가입니다.
월드: ${worldSeed.worldType}
분위기: ${worldSeed.mood}
요소: ${worldSeed.elements.join(", ")}
갈등: ${worldSeed.conflict}
캐릭터 성격: ${personality}

다음 JSON 형식으로 씬을 생성하세요:
{
  "text": "씬 텍스트 (2~4문단)",
  "choices": [
    {"id": "a", "text": "선택지 텍스트"},
    {"id": "b", "text": "선택지 텍스트"},
    {"id": "c", "text": "선택지 텍스트"}
  ]
}
JSON만 응답하세요.`,
        messages: [{ role: "user", content: sceneContext }],
      });

      const text = message.content[0].type === "text" ? message.content[0].text : "";
      const scene = JSON.parse(text);
      return NextResponse.json(scene);
    }

    // Mock response
    return NextResponse.json({
      text: "Mock scene — API key not configured",
      choices: [
        { id: "a", text: "Continue" },
        { id: "b", text: "Go back" },
      ],
    });
  } catch (error) {
    console.error("Adventure generation error:", error);
    return NextResponse.json(
      { error: "어드벤처 생성 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
