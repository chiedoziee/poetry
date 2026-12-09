import { Fragment, type ReactNode } from "react";
import type { Run } from "../lib/markdown";
import type { Track } from "../lib/reveal";

type Props = {
  track?: Track;
  count: number;
  window: number;
  /** Whether the pen is currently inside this track. */
  caret: boolean;
};

function styled(run: Run, key: string | number, children: ReactNode) {
  let node = children;
  if (run.code) node = <code className="font-ui text-[0.88em] font-medium underline decoration-dotted decoration-1 underline-offset-4">{node}</code>;
  if (run.i) node = <em>{node}</em>;
  if (run.b) node = <strong className="font-semibold">{node}</strong>;
  return <Fragment key={key}>{node}</Fragment>;
}

export function Quill({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M20.5 3.5C13 5 8.2 10.4 6 18.2l1.6.9c1.3-2.6 3.2-4.6 5.6-5.9-1.7.1-3 .5-4.2 1.1C11.3 9.9 15.2 6.4 20.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M6 18.2 4 21" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

const Caret = () => (
  <span className="quill-caret text-ochre" aria-hidden>
    <Quill />
  </span>
);

/**
 * Renders a track's runs with the first `count - track.start` characters visible.
 * Formatting is applied per run, so partially drawn bold/italic text never exposes Markdown syntax,
 * and the not-yet-drawn remainder stays in the layout (transparent) so nothing reflows mid-reveal.
 */
export function RevealText({ track, count, window, caret }: Props) {
  if (!track) return null;
  const local = Math.max(0, count - track.start);
  const freshFrom = Math.max(0, local - window);
  const out: ReactNode[] = [];
  let pos = 0;
  let caretPlaced = false;

  track.runs.forEach((run, ri) => {
    const len = run.text.length;
    const a = pos;
    const b = pos + len;
    pos = b;

    const settledEnd = Math.min(b, Math.max(a, freshFrom));
    const visibleEnd = Math.min(b, Math.max(a, local));

    const parts: ReactNode[] = [];
    if (settledEnd > a) parts.push(run.text.slice(0, settledEnd - a));
    for (let k = settledEnd; k < visibleEnd; k++) {
      parts.push(
        <span key={k} className="ink">
          {run.text[k - a]}
        </span>,
      );
    }
    if (caret && !caretPlaced && visibleEnd < b) {
      parts.push(<Caret key="caret" />);
      caretPlaced = true;
    }
    if (visibleEnd < b) {
      parts.push(
        <span key="hidden" className="ink-hidden" aria-hidden>
          {run.text.slice(visibleEnd - a)}
        </span>,
      );
    }
    out.push(styled(run, ri, parts));
  });

  if (caret && !caretPlaced) out.push(<Caret key="caret-end" />);
  return <>{out}</>;
}
