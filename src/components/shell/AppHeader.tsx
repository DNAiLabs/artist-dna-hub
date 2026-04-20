import { HelixMic } from "@/components/brand/HelixMic";
import { motion } from "framer-motion";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
}

export const AppHeader = ({ title, subtitle }: AppHeaderProps) => {
  return (
    <header className="glass-strong sticky top-0 z-40 safe-top px-5 pb-3 border-b border-border/40">
      <div className="flex items-center gap-3">
        <HelixMic size={40} />
        <div className="flex-1 min-w-0">
          <motion.h1
            key={title}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-base font-bold tracking-tight leading-tight truncate"
          >
            {title}
          </motion.h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">
            {subtitle ?? "DNAi Labs"}
          </p>
        </div>
        <div className="h-2 w-2 rounded-full bg-accent shadow-glow-red animate-pulse-glow" />
      </div>
    </header>
  );
};
