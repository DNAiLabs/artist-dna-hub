import { HelixMic } from "@/components/brand/HelixMic";
import { motion } from "framer-motion";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
}

export const AppHeader = ({ title, subtitle }: AppHeaderProps) => {
  return (
    <header
      className="glass-strong sticky top-0 z-40 px-5 pb-3 border-b border-border/40"
      style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1.25rem)" }}
    >
      <div className="flex items-center gap-3">
        <HelixMic size={40} />
        <div className="flex-1 min-w-0">
          <motion.h1
            key={title}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-[15px] font-bold tracking-tight leading-snug truncate"
          >
            {title}
          </motion.h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono mt-0.5 truncate">
            {subtitle ?? "DNAi Labs"}
          </p>
        </div>
        <div className="h-2 w-2 rounded-full bg-accent shadow-glow-red animate-pulse-glow shrink-0" />
      </div>
    </header>
  );
};
