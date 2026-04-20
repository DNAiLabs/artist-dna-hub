import { useCallback, useMemo, useState } from "react";
import { useSessionLocation } from "@/hooks/useSessionLocation";

export interface RhymeSuggestion {
  word: string;
  type: "perfect" | "slant" | "multi";
  syllables: number;
}

export interface Beat {
  id: string;
  title: string;
  producer: string;
  bpm: number;
  key: string;
  price: string;
  tags: string[];
}

const BEATS: Beat[] = [
  { id: "b1", title: "Helix Theory", producer: "Lab9", bpm: 92, key: "F# min", price: "$49", tags: ["Boom Bap", "Dark"] },
  { id: "b2", title: "Valley Smoke", producer: "MK Beats", bpm: 140, key: "C min", price: "$79", tags: ["Trap", "Hard"] },
  { id: "b3", title: "Sherman Nights", producer: "OakTone", bpm: 86, key: "A min", price: "$59", tags: ["Lo-Fi", "Mellow"] },
  { id: "b4", title: "Cypher Code", producer: "DNAi", bpm: 95, key: "G min", price: "$129", tags: ["Boom Bap", "Jazz"] },
  { id: "b5", title: "Coastline Drip", producer: "Lab9", bpm: 75, key: "D# min", price: "$69", tags: ["West Coast", "G-Funk"] },
];

/**
 * Local rhyme engine — placeholder logic that demonstrates slant + multisyllabic
 * suggestion shape. Swap for an LLM call later without touching UI.
 */
const SLANT_MAP: Record<string, RhymeSuggestion[]> = {
  default: [
    { word: "alive", type: "perfect", syllables: 2 },
    { word: "arrive", type: "perfect", syllables: 2 },
    { word: "design", type: "slant", syllables: 2 },
    { word: "underline", type: "multi", syllables: 4 },
    { word: "paradigm", type: "multi", syllables: 4 },
    { word: "frontline", type: "slant", syllables: 2 },
  ],
  fire: [
    { word: "desire", type: "perfect", syllables: 2 },
    { word: "higher", type: "perfect", syllables: 2 },
    { word: "live wire", type: "multi", syllables: 3 },
    { word: "empire", type: "slant", syllables: 2 },
    { word: "sapphire", type: "slant", syllables: 3 },
    { word: "amplifier", type: "multi", syllables: 4 },
  ],
  dna: [
    { word: "replay", type: "perfect", syllables: 2 },
    { word: "decay", type: "perfect", syllables: 2 },
    { word: "valet", type: "slant", syllables: 2 },
    { word: "résumé", type: "multi", syllables: 3 },
    { word: "underway", type: "multi", syllables: 3 },
    { word: "yesterday", type: "multi", syllables: 3 },
  ],
};

export const useArtistLab = () => {
  const [doc, setDoc] = useState<string>(
    "[Verse 1]\nI'm in the lab cooking codes that they can't decipher\nDouble-helix on the handle, every bar a live wire\nValley to the world, watch the DNA replay\n"
  );
  const [seedWord, setSeedWord] = useState<string>("fire");
  const [activeBeatId, setActiveBeatId] = useState<string>(BEATS[0].id);

  const suggestions = useMemo<RhymeSuggestion[]>(() => {
    const key = seedWord.trim().toLowerCase();
    return SLANT_MAP[key] ?? SLANT_MAP.default;
  }, [seedWord]);

  const insertWord = useCallback((word: string) => {
    setDoc((d) => (d.endsWith("\n") || d.length === 0 ? `${d}${word}` : `${d} ${word}`));
  }, []);

  const wordCount = useMemo(() => doc.trim().split(/\s+/).filter(Boolean).length, [doc]);
  const lineCount = useMemo(() => doc.split("\n").filter(Boolean).length, [doc]);

  // Multisyllabic detection: words with 3+ vowel groups, used to highlight in editor.
  const multisyllabicWords = useMemo(() => {
    const out = new Set<string>();
    const tokens = doc.toLowerCase().match(/[a-z']{3,}/g) ?? [];
    for (const t of tokens) {
      const groups = t.match(/[aeiouy]+/g) ?? [];
      if (groups.length >= 3) out.add(t);
    }
    return out;
  }, [doc]);

  const sessionLocation = useSessionLocation((s) => s.location);

  return {
    doc,
    setDoc,
    seedWord,
    setSeedWord,
    suggestions,
    beats: BEATS,
    activeBeat: BEATS.find((b) => b.id === activeBeatId) ?? BEATS[0],
    setActiveBeatId,
    insertWord,
    wordCount,
    lineCount,
    multisyllabicWords,
    sessionLocation,
  };
};
