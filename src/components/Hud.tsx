import { motion } from "framer-motion";
import type { Speed } from "../lib/reveal";
import { ChevronLeft, ChevronRight, FileText } from "./icons";

type Props = {
  index: number;
  total: number;
  speed: Speed;
  revealed: number;
  watching: boolean;
  drawerOpen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSpeed: (s: Speed) => void;
  onDrawer: () => void;
};

const SPEEDS: { id: Speed; label: string }[] = [
  { id: "poetic", label: "Poetic" },
  { id: "fast", label: "Fast" },
  { id: "instant", label: "Instant" },
];

const pad = (n: number) => String(n).padStart(2, "0");

export function Hud({ index, total, speed, revealed, watching, drawerOpen, onPrev, onNext, onSpeed, onDrawer }: Props) {
  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.6, type: "spring", stiffness: 160, damping: 20 }}
      className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0"
    >
      <div className="relative flex items-center gap-1 overflow-hidden rounded-full border border-ink bg-cream/85 p-1 font-ui text-[0.875rem] font-medium text-ink shadow-[4px_4px_0_#1E1E1E] backdrop-blur-md">
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="grid h-9 w-9 place-items-center rounded-full bg-ochre text-ink transition hover:bg-paper/40 disabled:bg-mist disabled:text-slate/40"
          aria-label="Previous slide"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-[4.5rem] px-1 text-center tabular-nums" aria-live="polite">
          {pad(index + 1)} <span className="text-slate/50">/</span> {pad(total)}
        </span>
        <button
          onClick={onNext}
          disabled={index >= total - 1}
          className="grid h-9 w-9 place-items-center rounded-full bg-ochre text-ink transition hover:bg-paper/40 disabled:bg-mist disabled:text-slate/40"
          aria-label="Next slide"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <span className="mx-1 hidden h-5 w-px bg-ink/25 sm:block" />

        <div className="hidden items-center sm:flex" role="radiogroup" aria-label="Reveal speed">
          {SPEEDS.map((s) => (
            <button
              key={s.id}
              role="radio"
              aria-checked={speed === s.id}
              onClick={() => onSpeed(s.id)}
              className={`relative rounded-full px-3 py-1.5 transition-colors ${speed === s.id ? "text-ink" : "text-slate/70 hover:text-ink"}`}
            >
              {speed === s.id && (
                <motion.span layoutId="speed-pill" className="absolute inset-0 rounded-full border border-ink bg-ochre" transition={{ type: "spring", stiffness: 500, damping: 36 }} />
              )}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </div>

        <span className="mx-1 h-5 w-px bg-ink/25" />

        <button
          onClick={onDrawer}
          className={`flex h-9 items-center gap-1.5 rounded-full px-3 transition-colors ${drawerOpen ? "bg-ink text-cream" : "hover:bg-paper"}`}
          aria-pressed={drawerOpen}
          title="Live Markdown drawer (⌘/Ctrl + E)"
        >
          <span className="relative">
            <FileText className="h-4 w-4" />
            {watching && <span className="absolute -top-0.5 -right-0.5 h-2 w-2 animate-pulse rounded-full border border-ink bg-ochre" />}
          </span>
          <span>.md</span>
        </button>

        <span className="absolute inset-x-6 bottom-0 h-[2px] overflow-hidden" aria-hidden>
          <span className="block h-full origin-left bg-ochre transition-transform duration-150" style={{ transform: `scaleX(${revealed})` }} />
        </span>
      </div>
    </motion.div>
  );
}
