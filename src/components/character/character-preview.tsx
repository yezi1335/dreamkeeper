"use client";

import type { Species, Expression, HairStyle } from "@/types";

interface CharacterPreviewProps {
  species: Species;
  expression: Expression;
  hairStyle: HairStyle;
  color: string;
  size?: number;
  animated?: boolean;
}

const SPECIES_SHAPES: Record<Species, { body: string; ears: string; tail: boolean }> = {
  human: {
    body: "M50,25 C50,11 61,2 75,2 C89,2 100,11 100,25 L100,50 C100,55 95,60 90,60 L60,60 C55,60 50,55 50,50 Z",
    ears: "",
    tail: false,
  },
  cat: {
    body: "M50,30 C50,15 61,5 75,5 C89,5 100,15 100,30 L100,50 C100,55 95,60 90,60 L60,60 C55,60 50,55 50,50 Z",
    ears: "M55,30 L48,8 L65,22 Z M95,30 L102,8 L85,22 Z",
    tail: true,
  },
  rabbit: {
    body: "M50,32 C50,18 61,8 75,8 C89,8 100,18 100,32 L100,52 C100,57 95,62 90,62 L60,62 C55,62 50,57 50,52 Z",
    ears: "M60,32 C58,28 56,2 62,0 C68,-2 68,25 66,30 Z M90,32 C88,28 86,2 92,0 C98,-2 98,25 96,30 Z",
    tail: false,
  },
  fox: {
    body: "M48,32 C48,16 60,6 75,6 C90,6 102,16 102,32 L100,52 C100,57 95,62 90,62 L60,62 C55,62 50,57 50,52 Z",
    ears: "M52,30 L42,6 L67,22 Z M98,30 L108,6 L83,22 Z",
    tail: true,
  },
  dragon: {
    body: "M48,30 C48,14 60,4 75,4 C90,4 102,14 102,30 L102,52 C102,58 96,64 90,64 L60,64 C54,64 48,58 48,52 Z",
    ears: "M50,28 L38,10 L46,8 L58,24 Z M100,28 L112,10 L104,8 L92,24 Z",
    tail: true,
  },
};

const EXPRESSION_EYES: Record<Expression, { left: string; right: string; mouth: string }> = {
  happy: {
    left: "M63,36 Q66,32 69,36",
    right: "M81,36 Q84,32 87,36",
    mouth: "M68,46 Q75,52 82,46",
  },
  calm: {
    left: "M64,35 L68,35",
    right: "M82,35 L86,35",
    mouth: "M70,47 L80,47",
  },
  excited: {
    left: "M64,33 A3,3 0 1,1 70,33 A3,3 0 1,1 64,33",
    right: "M80,33 A3,3 0 1,1 86,33 A3,3 0 1,1 80,33",
    mouth: "M66,45 Q75,55 84,45",
  },
  sleepy: {
    left: "M63,36 Q66,34 69,36",
    right: "M81,36 Q84,34 87,36",
    mouth: "M72,48 Q75,50 78,48",
  },
  mysterious: {
    left: "M64,33 A3,2.5 0 1,1 70,33 A3,2.5 0 1,1 64,33",
    right: "M80,33 A3,2.5 0 1,1 86,33 A3,2.5 0 1,1 80,33",
    mouth: "M70,47 Q75,50 80,47",
  },
  brave: {
    left: "M63,32 L66,30 L69,35",
    right: "M81,35 L84,30 L87,32",
    mouth: "M68,46 L75,48 L82,46",
  },
};

const HAIR_PATHS: Record<HairStyle, string> = {
  short: "M52,25 Q55,10 65,8 Q75,5 85,8 Q95,10 98,25 Q92,18 75,15 Q58,18 52,25 Z",
  long: "M48,25 Q52,8 65,4 Q75,1 85,4 Q98,8 102,25 L105,55 Q100,58 95,55 L98,30 Q92,15 75,12 Q58,15 52,30 L55,55 Q50,58 45,55 Z",
  curly: "M50,26 Q48,12 60,6 Q70,1 82,4 Q95,8 100,22 Q102,16 98,10 Q92,4 82,2 Q70,-1 58,4 Q46,10 48,24 Z M48,28 Q45,32 50,36 Q46,34 48,28 Z M102,28 Q105,32 100,36 Q104,34 102,28 Z",
  spiky: "M52,28 L48,6 L62,22 L58,0 L72,18 L75,-4 L78,18 L92,0 L88,22 L102,6 L98,28 Z",
  ponytail: "M52,25 Q55,10 65,8 Q75,5 85,8 Q95,10 98,25 Q92,18 75,15 Q58,18 52,25 Z M90,20 Q98,22 102,35 Q105,48 100,60 Q96,55 98,42 Q99,30 90,24 Z",
  braids: "M52,25 Q55,10 65,8 Q75,5 85,8 Q95,10 98,25 Q92,18 75,15 Q58,18 52,25 Z M55,25 Q50,35 48,50 Q46,58 50,62 Q54,58 52,50 Q54,38 58,28 Z M95,25 Q100,35 102,50 Q104,58 100,62 Q96,58 98,50 Q96,38 92,28 Z",
  messy: "M48,28 L52,10 L58,24 L55,5 L68,20 L62,2 L78,18 L75,-2 L88,16 L85,0 L98,20 L95,8 L104,26 Q98,14 75,10 Q52,14 48,28 Z",
  none: "",
};

export function CharacterPreview({
  species,
  expression,
  hairStyle,
  color,
  size = 150,
  animated = true,
}: CharacterPreviewProps) {
  const shape = SPECIES_SHAPES[species];
  const eyes = EXPRESSION_EYES[expression];
  const hair = HAIR_PATHS[hairStyle];

  return (
    <div
      className="relative inline-block"
      style={{
        width: size,
        height: size,
        animation: animated ? "float 3s ease-in-out infinite" : "none",
      }}
    >
      {/* Glow effect */}
      <div
        className="absolute inset-0 rounded-full blur-2xl opacity-30"
        style={{ backgroundColor: color }}
      />

      <svg
        viewBox="30 -10 90 90"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ears (behind head) */}
        {shape.ears && (
          <path d={shape.ears} fill={color} opacity={0.85} />
        )}

        {/* Body */}
        <path d={shape.body} fill={color} />

        {/* Body inner shading */}
        <path
          d={shape.body}
          fill="url(#bodyShading)"
          opacity={0.3}
        />

        {/* Hair */}
        {hair && (
          <path
            d={hair}
            fill={color}
            opacity={0.7}
            filter="url(#hairShadow)"
          />
        )}

        {/* Eyes */}
        <path d={eyes.left} stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d={eyes.right} stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* Eye sparkle for happy/excited */}
        {(expression === "happy" || expression === "excited") && (
          <>
            <circle cx="66" cy="32" r="1" fill="white" opacity="0.8" />
            <circle cx="84" cy="32" r="1" fill="white" opacity="0.8" />
          </>
        )}

        {/* Mouth */}
        <path d={eyes.mouth} stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* Blush for emotional/happy */}
        {(expression === "happy" || expression === "excited") && (
          <>
            <ellipse cx="60" cy="42" rx="4" ry="2" fill="#F472B6" opacity="0.3" />
            <ellipse cx="90" cy="42" rx="4" ry="2" fill="#F472B6" opacity="0.3" />
          </>
        )}

        {/* Tail */}
        {shape.tail && (
          <path
            d="M48,55 Q35,50 30,58 Q28,64 35,62"
            stroke={color}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            opacity={0.7}
          />
        )}

        {/* Defs */}
        <defs>
          <linearGradient id="bodyShading" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" />
            <stop offset="100%" stopColor="black" />
          </linearGradient>
          <filter id="hairShadow">
            <feDropShadow dx="0" dy="2" stdDeviation="1" floodOpacity="0.2" />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
