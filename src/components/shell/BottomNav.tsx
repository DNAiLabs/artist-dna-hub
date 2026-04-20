import { motion } from "framer-motion";
import { User, Radio, MapPin, FlaskConical } from "lucide-react";
import type { TabKey } from "@/types/app";

interface BottomNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

const tabs: { key: TabKey; label: string; icon: typeof User }[] = [
  { key: "identity", label: "Identity", icon: User },
  { key: "network", label: "Network", icon: Radio },
  { key: "circuit", label: "Circuit", icon: MapPin },
  { key: "lab", label: "Lab", icon: FlaskConical },
];

export const BottomNav = ({ active, onChange }: BottomNavProps) => {
  const handlePress = (key: TabKey) => {
    if (key === active) return;
    // haptic-style feedback (vibration when supported)
    if ("vibrate" in navigator) {
      try { navigator.vibrate?.(8); } catch { /* noop */ }
    }
    onChange(key);
  };

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-2">
        <div className="glass-strong relative rounded-3xl border border-border/60 shadow-elevated px-2 py-2">
          <div className="grid grid-cols-4 relative">
            {tabs.map((t) => {
              const isActive = active === t.key;
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  onClick={() => handlePress(t.key)}
                  className="relative flex flex-col items-center gap-1 py-2 outline-none"
                  aria-label={t.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-1 rounded-2xl bg-gradient-helix opacity-20"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <motion.span
                    animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -1 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="relative z-10"
                  >
                    <Icon
                      size={22}
                      className={isActive ? "text-primary-glow" : "text-muted-foreground"}
                      strokeWidth={isActive ? 2.4 : 1.8}
                    />
                  </motion.span>
                  <span
                    className={`relative z-10 text-[10px] font-medium tracking-wide ${
                      isActive ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
