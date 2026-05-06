import { NextRequest, NextResponse } from "next/server";
import type { DreamAnalysis } from "@/types";

const DREAM_TYPE_STYLES: Record<string, string> = {
  adventure: "epic landscape, golden light, ancient ruins, brave atmosphere",
  horror: "dark shadows, ominous mist, eerie moonlight, unsettling",
  fantasy: "magical particles, enchanted forest, arcane glowing runes",
  slice_of_life: "warm nostalgic scene, soft sunlight, cozy atmosphere",
  flight: "vast sky, clouds, wind, soaring perspective from above",
  aquatic: "deep ocean, bioluminescent creatures, underwater coral",
  cosmic: "nebulae, stars, planets, vast cosmic void, auroras",
  mystery: "fog, hidden symbols, candlelight, enigmatic atmosphere",
};

function buildDallePrompt(
  sceneText: string,
  analysis: Pick<DreamAnalysis, "dreamType" | "worldSeed" | "keywords" | "emotions">
): string {
  const sceneSnippet = sceneText.replace(/\n/g, " ").slice(0, 250);
  const typeStyle = DREAM_TYPE_STYLES[analysis.dreamType] || "";
  const elements = analysis.worldSeed.elements.slice(0, 2).join(", ");
  const mood = analysis.worldSeed.mood;
  const keywords = analysis.keywords.slice(0, 3).join(", ");

  return [
    "No text, no words, no letters, no UI elements.",
    "Digital art, fantasy dreamscape illustration, ethereal and luminous,",
    "dark purple and blue tones with glowing accents, glass-like transparency.",
    `Dream world: ${analysis.worldSeed.worldType}.`,
    `Atmosphere: ${mood}. ${typeStyle}.`,
    `Key elements: ${elements}.`,
    `Keywords: ${keywords}.`,
    `Scene: ${sceneSnippet}`,
  ].join(" ");
}

export async function POST(req: NextRequest) {
  try {
    const { sceneText, dreamAnalysis } = await req.json();

    if (!sceneText || typeof sceneText !== "string") {
      return NextResponse.json(
        { error: "Scene text is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured." },
        { status: 503 }
      );
    }

    const { default: OpenAI } = await import("openai");
    const client = new OpenAI({ apiKey });

    const prompt = buildDallePrompt(sceneText, dreamAnalysis);

    const response = await client.images.generate({
      model: "dall-e-3",
      prompt,
      size: "1024x1024",
      quality: "standard",
      style: "vivid",
      n: 1,
    });

    const imageUrl = response.data?.[0]?.url;
    const revisedPrompt = response.data?.[0]?.revised_prompt;

    if (!imageUrl) {
      return NextResponse.json(
        { error: "No image was generated." },
        { status: 500 }
      );
    }

    return NextResponse.json({ imageUrl, revisedPrompt });
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate image." },
      { status: 500 }
    );
  }
}
