import { motion } from "framer-motion";

interface HelixMicProps {
  size?: number;
  className?: string;
}

/**
 * Animated DNAi Labs / Artist DNA logo:
 * Microphone with a spinning double-helix handle.
 */
export const HelixMic = ({ size = 36, className = "" }: HelixMicProps) => {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <defs>
        <linearGradient id="helixGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(208 65% 66%)" />
          <stop offset="100%" stopColor="hsl(356 95% 46%)" />
        </linearGradient>
        <radialGradient id="micGrad" cx="0.5" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="hsl(208 80% 75%)" />
          <stop offset="100%" stopColor="hsl(208 65% 40%)" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Mic head */}
      <g filter="url(#glow)">
        <rect x="22" y="6" width="20" height="28" rx="10" fill="url(#micGrad)" />
        {/* Grille lines */}
        <line x1="25" y1="14" x2="39" y2="14" stroke="hsl(230 33% 7%)" strokeWidth="1" opacity="0.5" />
        <line x1="25" y1="20" x2="39" y2="20" stroke="hsl(230 33% 7%)" strokeWidth="1" opacity="0.5" />
        <line x1="25" y1="26" x2="39" y2="26" stroke="hsl(230 33% 7%)" strokeWidth="1" opacity="0.5" />
      </g>

      {/* Spinning double helix handle */}
      <g style={{ transformOrigin: "32px 48px" }}>
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "32px 48px", transformBox: "fill-box" }}
        >
          {Array.from({ length: 6 }).map((_, i) => {
            const t = i / 5;
            const y = 36 + t * 22;
            const x1 = 32 + Math.sin(t * Math.PI * 2) * 6;
            const x2 = 32 - Math.sin(t * Math.PI * 2) * 6;
            return (
              <g key={i}>
                <circle cx={x1} cy={y} r="1.8" fill="hsl(208 65% 66%)" />
                <circle cx={x2} cy={y} r="1.8" fill="hsl(356 95% 46%)" />
                {i < 5 && (
                  <line
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke="url(#helixGrad)"
                    strokeWidth="0.8"
                    opacity="0.7"
                  />
                )}
              </g>
            );
          })}
        </motion.g>
      </g>
    </motion.svg>
  );
};
