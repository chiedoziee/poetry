import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Run, Slide } from "./markdown";

export type Speed = "poetic" | "fast" | "instant";

/** Cost units per second. Punctuation and line breaks cost more, so verse "breathes". */
const RATE: Record<Speed, number> = { poetic: 30, fast: 220, instant: Infinity };
const START_DELAY_S = 0.45;
const TRACK_PAUSE = 10;

export type Track = { id: string; start: number; runs: Run[] };

export type Layout = {
  tracks: Record<string, Track>;
  order: string[];
  total: number;
  cum: Float64Array;
};

function charCost(ch: string, next: string | undefined) {
  if (ch === "\n") return next === "\n" ? 6 : 9;
  if (ch === "." || ch === "!" || ch === "?" || ch === "—") return 7;
  if (ch === "," || ch === ";" || ch === ":") return 4;
  if (ch === " ") return 1.3;
  return 1;
}

export function layoutSlide(slide: Slide): Layout {
  const quote = (n: number): [string, Run[] | undefined][] => [
    [`quote-${n}`, slide.quotes[n]?.runs],
    [`cite-${n}`, slide.quotes[n]?.cite],
  ];
  if (slide.layout === "pairs") {
    const entries: [string, Run[] | undefined][] = [
      ["kicker", slide.kicker],
      ["h1", slide.h1],
      ["h2", slide.h2],
      ...slide.body.flatMap((b, n) => [[`body-${n}`, b.runs] as [string, Run[]], ...quote(n)]),
    ];
    return build(entries);
  }
  return build([
    ["kicker", slide.kicker],
    ["h1", slide.h1],
    ["h2", slide.h2],
    ...slide.body.map((b, n) => [`body-${n}`, b.runs] as [string, Run[]]),
    ...slide.flow.flatMap((b, n) => [
      [`flow-${n}`, b.runs] as [string, Run[]],
      [`flowcite-${n}`, b.kind === "quote" ? b.cite : undefined] as [string, Run[] | undefined],
    ]),
    ...slide.quotes.flatMap((_, n) => quote(n)),
  ]);
}

function build(entries: [string, Run[] | undefined][]): Layout {
  const tracks: Record<string, Track> = {};
  const order: string[] = [];
  const costs: number[] = [];
  let pos = 0;
  for (const [id, runs] of entries) {
    if (!runs?.length) continue;
    const text = runs.map((r) => r.text).join("");
    tracks[id] = { id, start: pos, runs };
    order.push(id);
    for (let k = 0; k < text.length; k++) costs.push(charCost(text[k], text[k + 1]) + (k === 0 && pos > 0 ? TRACK_PAUSE : 0));
    pos += text.length;
  }
  const cum = new Float64Array(costs.length);
  let acc = 0;
  costs.forEach((c, n) => (cum[n] = acc += c));
  return { tracks, order, total: pos, cum };
}

/** Number of characters whose cumulative cost fits within `progress`. */
function countAt(cum: Float64Array, progress: number) {
  let lo = 0;
  let hi = cum.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= progress) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function useReveal(layout: Layout, speed: Speed, slideKey: string) {
  const progress = useRef(0);
  const [count, setCount] = useState(0);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const reduceMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const rate = reduceMotion ? Infinity : RATE[speed];

  useEffect(() => {
    progress.current = rate === Infinity ? Infinity : -START_DELAY_S * rate;
    setCount(rate === Infinity ? layoutRef.current.total : 0);
    // Restart only when the slide changes, not on speed or live edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideKey]);

  useEffect(() => {
    if (rate === Infinity) progress.current = Infinity;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const { cum, total } = layoutRef.current;
      if (progress.current !== Infinity) progress.current += dt * rate;
      const next = progress.current === Infinity ? total : Math.min(total, countAt(cum, progress.current));
      setCount((c) => (c === next ? c : next));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rate]);

  const complete = useCallback(() => {
    progress.current = Infinity;
    setCount(layoutRef.current.total);
  }, []);

  const total = layout.total;
  const shown = Math.min(count, total);
  return {
    count: shown,
    done: shown >= total,
    complete,
    /** Characters kept as individually animated spans behind the pen. */
    window: rate === Infinity ? 0 : Math.max(18, Math.ceil(rate * 0.6)),
  };
}
