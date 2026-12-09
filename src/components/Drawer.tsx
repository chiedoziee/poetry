import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { canWatchFiles } from "../lib/useMarkdownSource";
import { Close, Download, Eye, Reset, Upload } from "./icons";

type Props = {
  open: boolean;
  markdown: string;
  name: string;
  watching: boolean;
  lastSync: number | null;
  error: string | null;
  onChange: (md: string) => void;
  onClose: () => void;
  onWatch: () => void;
  onUpload: () => void;
  onStopWatching: () => void;
  onReset: () => void;
  onCaretSlide: (n: number) => void;
  slideCount: number;
};

const RULE = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const FENCE = /^\s{0,3}(```|~~~)/;

/** Which slide a caret offset falls in, mirroring `splitSlides`. */
function slideAt(md: string, offset: number) {
  const lines = md.slice(0, offset).split("\n");
  let n = 0;
  let fence = false;
  let seenContent = false;
  lines.forEach((line, i) => {
    if (FENCE.test(line)) fence = !fence;
    if (!fence && RULE.test(line) && i > 0 && i < lines.length - 1) {
      if (seenContent) n++;
      seenContent = false;
    } else if (line.trim()) seenContent = true;
  });
  return n;
}

function ago(ts: number | null, now: number) {
  if (!ts) return "";
  const s = Math.max(0, Math.round((now - ts) / 1000));
  return s < 2 ? "just now" : s < 60 ? `${s}s ago` : `${Math.round(s / 60)}m ago`;
}

export function Drawer(p: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!p.open) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    const t = setTimeout(() => ref.current?.focus({ preventScroll: true }), 250);
    return () => (clearInterval(id), clearTimeout(t));
  }, [p.open]);

  const syncCaret = () => {
    const el = ref.current;
    if (el) p.onCaretSlide(slideAt(el.value, el.selectionStart));
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([p.markdown], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: p.name.endsWith(".md") ? p.name : "presentation.md" });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {p.open && (
        <motion.aside
          key="drawer"
          initial={{ x: "102%" }}
          animate={{ x: 0 }}
          exit={{ x: "102%" }}
          transition={{ type: "spring", stiffness: 260, damping: 32 }}
          className="fixed top-0 right-0 bottom-0 z-50 flex w-[min(560px,94vw)] flex-col border-l border-ink bg-cream shadow-[-8px_0_0_rgba(30,30,30,0.06)]"
          aria-label="Live Markdown editor"
        >
          <div className="flex items-start gap-3 border-b border-ink px-5 py-4">
            <div className="min-w-0 flex-1">
              <div className="font-ui text-[0.7rem] font-medium tracking-[0.18em] text-slate uppercase">Live manuscript</div>
              <div className="mt-0.5 truncate font-display text-[1.25rem] font-bold text-ink">{p.name}</div>
              <div className="mt-1 flex items-center gap-2 font-ui text-[0.8rem] text-slate">
                {p.watching ? (
                  <>
                    <span className="h-2 w-2 animate-pulse rounded-full border border-ink bg-ochre" />
                    Watching file · synced {ago(p.lastSync, now)}
                    <button onClick={p.onStopWatching} className="underline decoration-ink/30 underline-offset-2 hover:text-ink">
                      stop
                    </button>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full border border-ink bg-mist" />
                    Local draft · edits redraw instantly
                  </>
                )}
              </div>
              {p.error && <div className="mt-1 font-ui text-[0.8rem] text-ink">⚠ {p.error}</div>}
            </div>
            <button onClick={p.onClose} className="grid h-9 w-9 place-items-center rounded-full border border-ink hover:bg-paper" aria-label="Close drawer">
              <Close className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-ink/20 px-5 py-3 font-ui text-[0.8rem] font-medium">
            {canWatchFiles && (
              <button onClick={p.onWatch} className="flex items-center gap-1.5 rounded-full border border-ink bg-ochre px-3 py-1.5 hover:bg-paper/40">
                <Eye className="h-3.5 w-3.5" /> Open &amp; watch
              </button>
            )}
            <button onClick={p.onUpload} className="flex items-center gap-1.5 rounded-full border border-ink px-3 py-1.5 hover:bg-paper">
              <Upload className="h-3.5 w-3.5" /> Upload
            </button>
            <button onClick={download} className="flex items-center gap-1.5 rounded-full border border-ink px-3 py-1.5 hover:bg-paper">
              <Download className="h-3.5 w-3.5" /> Download
            </button>
            <button onClick={p.onReset} className="flex items-center gap-1.5 rounded-full border border-ink/40 px-3 py-1.5 text-slate hover:bg-paper">
              <Reset className="h-3.5 w-3.5" /> Reset
            </button>
          </div>

          <textarea
            ref={ref}
            value={p.markdown}
            onChange={(e) => {
              p.onChange(e.target.value);
              p.onCaretSlide(slideAt(e.target.value, e.target.selectionStart));
            }}
            onClick={syncCaret}
            onKeyUp={(e) => e.key.startsWith("Arrow") && syncCaret()}
            spellCheck={false}
            className="scrollbar-thin min-h-0 flex-1 resize-none bg-paper/50 px-5 py-4 font-mono text-[13px] leading-[1.7] text-ink outline-none placeholder:text-slate/50"
            placeholder={"# Headline\n## Subtitle\n\nVerse lines…\n\n> First card\n\n> Second card\n\n---\n\n# Next slide"}
          />

          <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t border-ink px-5 py-3 font-ui text-[0.75rem] text-slate">
            <span><code className="text-ink"># </code> headline</span>
            <span><code className="text-ink">## </code> subtitle</span>
            <span><code className="text-ink">### </code> eyebrow label</span>
            <span><code className="text-ink">&gt; </code> cards (first two)</span>
            <span><code className="text-ink">*em* **strong**</code> inline</span>
            <span><code className="text-ink">---</code> new slide · {p.slideCount} total</span>
            <span><code className="text-ink">![alt](path)</code> slide image</span>
            <span><code className="text-ink">&lt;!-- layout: flow --&gt;</code> no image</span>
            <span><code className="text-ink">&lt;!-- layout: center --&gt;</code> image centred</span>
            <span><code className="text-ink">&lt;!-- cards: text | row --&gt;</code> cards under text</span>
            <span className="col-span-2">
              <code className="text-ink">&lt;!-- scene: lake | night | birds | pasture | lineage | room | none --&gt;</code>
            </span>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
