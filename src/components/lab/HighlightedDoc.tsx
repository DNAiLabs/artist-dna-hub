import { useMemo } from "react";

interface Props {
  text: string;
  highlights: Set<string>;
}

/**
 * Renders the same text as the textarea sitting above it, but with
 * multisyllabic matches wrapped in a glowing span. Pure visual overlay —
 * pointer-events disabled so the textarea owns interaction.
 */
export const HighlightedDoc = ({ text, highlights }: Props) => {
  const nodes = useMemo(() => {
    if (highlights.size === 0) return text;
    // Split while preserving delimiters and newlines.
    const parts = text.split(/(\s+)/);
    return parts.map((p, i) => {
      const clean = p.toLowerCase().replace(/[^a-z']/g, "");
      if (clean && highlights.has(clean)) {
        return (
          <span
            key={i}
            className="text-primary-glow drop-shadow-[0_0_6px_hsl(208_80%_75%/0.6)] font-semibold"
          >
            {p}
          </span>
        );
      }
      return <span key={i}>{p}</span>;
    });
  }, [text, highlights]);

  return (
    <pre
      aria-hidden
      className="absolute inset-0 px-4 py-4 font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-transparent pointer-events-none m-0 overflow-hidden"
    >
      {nodes}
      {/* trailing space so the last line height matches textarea */}
      {"\u200b"}
    </pre>
  );
};
