import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "./icons";

export type Command = { id: string; group: "Slides" | "Actions"; label: string; hint?: string; run: () => void };

export function CommandPalette({ open, commands, onClose }: { open: boolean; commands: Command[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((c) => terms.every((t) => `${c.label} ${c.hint ?? ""} ${c.group}`.toLowerCase().includes(t)));
  }, [q, commands]);

  const run = (c?: Command) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/25 px-4 pt-[14vh] backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onClose}
        >
          <motion.div
            role="dialog"
            aria-label="Command palette"
            initial={{ y: 16, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onMouseDown={(e) => e.stopPropagation()}
            className="w-full max-w-xl border border-ink bg-cream shadow-[8px_8px_0_#1E1E1E]"
          >
            <div className="flex items-center gap-3 border-b border-ink px-4">
              <Search className="h-5 w-5 text-slate" />
              <input
                ref={input}
                value={q}
                onChange={(e) => (setQ(e.target.value), setSel(0))}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") (e.preventDefault(), setSel((s) => Math.min(results.length - 1, s + 1)));
                  else if (e.key === "ArrowUp") (e.preventDefault(), setSel((s) => Math.max(0, s - 1)));
                  else if (e.key === "Enter") run(results[sel]);
                  else if (e.key === "Escape") onClose();
                }}
                placeholder="Jump to a poem, or run a command…"
                className="h-14 flex-1 bg-transparent font-verse text-[1.1rem] text-ink outline-none placeholder:text-slate/50"
              />
              <kbd className="rounded-full border border-slate/30 px-2 py-0.5 font-ui text-[0.7rem] text-slate">esc</kbd>
            </div>
            <ul className="scrollbar-thin max-h-[50vh] overflow-y-auto py-2">
              {results.length === 0 && <li className="px-5 py-6 font-ui text-[0.875rem] text-slate">Nothing matches “{q}”.</li>}
              {results.map((c, n) => (
                <li key={c.id}>
                  {(n === 0 || results[n - 1].group !== c.group) && (
                    <div className="px-5 pt-3 pb-1 font-ui text-[0.68rem] font-medium tracking-[0.18em] text-slate/70 uppercase">{c.group}</div>
                  )}
                  <button
                    onMouseEnter={() => setSel(n)}
                    onClick={() => run(c)}
                    className={`flex w-full items-center gap-3 px-5 py-2.5 text-left ${n === sel ? "bg-mint" : ""}`}
                  >
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${n === sel ? "bg-ochre" : "bg-ink/20"}`} />
                    <span className="flex-1 truncate font-verse text-[1.05rem] text-ink">{c.label}</span>
                    {c.hint && <span className="font-ui text-[0.75rem] text-slate">{c.hint}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
