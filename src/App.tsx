import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CommandPalette, type Command } from "./components/CommandPalette";
import { Drawer } from "./components/Drawer";
import { Hud } from "./components/Hud";
import { LivingCanvas } from "./components/LivingCanvas";
import { Stage } from "./components/Stage";
import { TopBar } from "./components/TopBar";
import { parseDeck } from "./lib/markdown";
import { layoutSlide, useReveal, type Speed } from "./lib/reveal";
import { canWatchFiles, useMarkdownSource } from "./lib/useMarkdownSource";

const SPEED_KEY = "poempulse:speed";

function initialIndex() {
  const n = parseInt(location.hash.replace(/^#\/?/, ""), 10);
  return Number.isFinite(n) && n > 0 ? n - 1 : 0;
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.tagName === "SELECT");

export default function App() {
  const source = useMarkdownSource();
  const slides = useMemo(() => parseDeck(source.markdown), [source.markdown]);
  const [rawIndex, setIndex] = useState(initialIndex);
  const index = Math.min(rawIndex, slides.length - 1);
  const slide = slides[index];

  const [speed, setSpeed] = useState<Speed>(() => (localStorage.getItem(SPEED_KEY) as Speed) || "poetic");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const [replayKey, setReplayKey] = useState(0);
  const layout = useMemo(() => layoutSlide(slide), [slide]);
  const reveal = useReveal(layout, speed, `${index}:${replayKey}`);

  useEffect(() => {
    localStorage.setItem(SPEED_KEY, speed);
  }, [speed]);
  useEffect(() => {
    history.replaceState(null, "", `#/${index + 1}`);
    document.title = `${slide.title} — Poetry 101 by Chiedozie`;
  }, [index, slide.title]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [index]);

  const clamp = useCallback((n: number) => Math.max(0, Math.min(slides.length - 1, n)), [slides.length]);
  const go = useCallback((n: number) => setIndex(clamp(n)), [clamp]);
  const next = useCallback(() => setIndex((i) => clamp(clamp(i) + 1)), [clamp]);
  const prev = useCallback(() => setIndex((i) => clamp(clamp(i) - 1)), [clamp]);

  const present = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  const load = useCallback(async () => {
    if (!(canWatchFiles && (await source.openAndWatch()))) fileInput.current?.click();
  }, [source]);

  // Toast whenever new content arrives from disk or upload.
  useEffect(() => {
    if (!source.lastSync) return;
    setToast(source.watching ? `Synced from ${source.name}` : `Loaded ${source.name}`);
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [source.lastSync, source.name, source.watching]);

  // Pointer parallax, normalised to -1…1 and smoothed.
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 40, damping: 18, mass: 0.8 });
  const my = useSpring(rawY, { stiffness: 40, damping: 18, mass: 0.8 });
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / innerWidth) * 2 - 1);
      rawY.set((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener("pointermove", onMove);
    return () => removeEventListener("pointermove", onMove);
  }, [rawX, rawY]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && key === "e") return e.preventDefault(), setDrawerOpen((o) => !o);
      if (mod && key === "k") return e.preventDefault(), setPaletteOpen((o) => !o);
      if (key === "escape") {
        if (paletteOpen) setPaletteOpen(false);
        else if (drawerOpen) setDrawerOpen(false);
        return;
      }
      if (isTyping(e.target) || paletteOpen || mod || e.altKey) return;

      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          e.preventDefault();
          next();
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
          e.preventDefault();
          prev();
          break;
        case " ":
        case "Enter":
          e.preventDefault();
          if (e.shiftKey) prev();
          else if (!reveal.done) reveal.complete();
          else next();
          break;
        case "Home":
          go(0);
          break;
        case "End":
          go(slides.length - 1);
          break;
        case "f":
          present();
          break;
        case "s":
          setSpeed((s) => (s === "poetic" ? "fast" : s === "fast" ? "instant" : "poetic"));
          break;
        case "/":
          e.preventDefault();
          setPaletteOpen(true);
          break;
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [next, prev, go, present, reveal, slides.length, drawerOpen, paletteOpen]);

  // Drag a .md file anywhere to present it.
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const enter = (e: DragEvent) => hasFiles(e) && (depth++, setDragging(true));
    const leave = (e: DragEvent) => hasFiles(e) && --depth <= 0 && ((depth = 0), setDragging(false));
    const over = (e: DragEvent) => hasFiles(e) && e.preventDefault();
    const drop = (e: DragEvent) => {
      if (!hasFiles(e) || !e.dataTransfer) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      setIndex(0);
      source.loadDrop(e.dataTransfer);
    };
    addEventListener("dragenter", enter);
    addEventListener("dragleave", leave);
    addEventListener("dragover", over);
    addEventListener("drop", drop);
    return () => {
      removeEventListener("dragenter", enter);
      removeEventListener("dragleave", leave);
      removeEventListener("dragover", over);
      removeEventListener("drop", drop);
    };
  }, [source]);

  const commands: Command[] = useMemo(
    () => [
      ...slides.map((s) => ({
        id: `slide-${s.index}`,
        group: "Slides" as const,
        label: s.title,
        hint: String(s.index + 1).padStart(2, "0"),
        run: () => go(s.index),
      })),
      ...(canWatchFiles ? [{ id: "watch", group: "Actions" as const, label: "Open & watch a .md file", hint: "live sync", run: () => source.openAndWatch() }] : []),
      { id: "upload", group: "Actions", label: "Upload a .md file", hint: "one-off", run: () => fileInput.current?.click() },
      { id: "drawer", group: "Actions", label: "Toggle live Markdown drawer", hint: "⌘E", run: () => setDrawerOpen((o) => !o) },
      { id: "present", group: "Actions", label: "Present fullscreen", hint: "F", run: present },
      { id: "poetic", group: "Actions", label: "Reveal speed: Poetic", hint: "S", run: () => setSpeed("poetic") },
      { id: "fast", group: "Actions", label: "Reveal speed: Fast", hint: "S", run: () => setSpeed("fast") },
      { id: "instant", group: "Actions", label: "Reveal speed: Instant", hint: "S", run: () => setSpeed("instant") },
      { id: "replay", group: "Actions", label: "Replay this slide's reveal", run: () => setReplayKey((k) => k + 1) },
      { id: "reset", group: "Actions", label: "Reset to the default deck", run: () => (source.reset(), go(0)) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slides, go, present, source.openAndWatch, source.reset],
  );

  const revealedFraction = layout.total ? reveal.count / layout.total : 1;

  return (
    <div className="grain relative min-h-full overflow-x-hidden bg-cream">
      <LivingCanvas slide={index} mx={mx} my={my} />

      <TopBar slides={slides} index={index} onJump={go} onSearch={() => setPaletteOpen(true)} onPresent={present} onLoad={load} />

      <Stage
        slide={slide}
        total={slides.length}
        layout={layout}
        count={reveal.count}
        window={reveal.window}
        done={reveal.done}
        mx={mx}
        my={my}
      />

      <Hud
        index={index}
        total={slides.length}
        speed={speed}
        revealed={revealedFraction}
        watching={source.watching}
        drawerOpen={drawerOpen}
        onPrev={prev}
        onNext={next}
        onSpeed={setSpeed}
        onDrawer={() => setDrawerOpen((o) => !o)}
      />

      <Drawer
        open={drawerOpen}
        markdown={source.markdown}
        name={source.name}
        watching={source.watching}
        lastSync={source.lastSync}
        error={source.error}
        slideCount={slides.length}
        onChange={source.setMarkdown}
        onClose={() => setDrawerOpen(false)}
        onWatch={source.openAndWatch}
        onUpload={() => fileInput.current?.click()}
        onStopWatching={source.stopWatching}
        onReset={() => (source.reset(), go(0))}
        onCaretSlide={go}
      />

      <CommandPalette open={paletteOpen} commands={commands} onClose={() => setPaletteOpen(false)} />

      <input
        ref={fileInput}
        type="file"
        accept=".md,.markdown,.txt,text/markdown,text/plain"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) (setIndex(0), source.loadFile(f));
          e.target.value = "";
        }}
      />

      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-[80] grid place-items-center bg-cream/80 p-6 backdrop-blur-sm"
          >
            <div className="flex flex-col items-center gap-3 rounded-[2rem] border-2 border-dashed border-ochre px-14 py-12 text-center">
              <span className="font-display text-[clamp(2rem,4vw,3.25rem)] font-bold text-slate">Drop your poems here</span>
              <span className="font-ui text-[0.875rem] font-medium text-slate">
                Any <code>.md</code> file — slides split on <code>---</code>
                {canWatchFiles && " · it keeps syncing when you save"}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="fixed top-20 left-1/2 z-[75] -translate-x-1/2 rounded-full border border-ink bg-ochre px-4 py-1.5 font-ui text-[0.875rem] font-medium text-ink shadow-[3px_3px_0_#1E1E1E]"
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
