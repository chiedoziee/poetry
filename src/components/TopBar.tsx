import { motion } from "framer-motion";
import type { Slide } from "../lib/markdown";
import { Feather, Play, Search, Upload } from "./icons";

type Props = {
  slides: Slide[];
  index: number;
  onJump: (n: number) => void;
  onSearch: () => void;
  onPresent: () => void;
  onLoad: () => void;
};

const MAX_LINKS = 7;

export function TopBar({ slides, index, onJump, onSearch, onPresent, onLoad }: Props) {
  // Keep the active slide inside the visible window of jump links.
  const start = Math.max(0, Math.min(index - Math.floor(MAX_LINKS / 2), slides.length - MAX_LINKS));
  const visible = slides.slice(start, start + MAX_LINKS);

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-5 py-4 lg:px-10">
        <a href="#/1" onClick={(e) => (e.preventDefault(), onJump(0))} className="flex shrink-0 items-center gap-2 text-ink">
          <Feather className="h-6 w-6" />
          <span className="hidden font-display text-[1.25rem] font-bold tracking-tight min-[380px]:inline">
            Poetry 101<span className="hidden sm:inline"> by Chiedozie</span>
          </span>
        </a>

        <nav className="mx-auto hidden min-w-0 items-center gap-1 xl:flex" aria-label="Sections">
          {visible.map((s) => {
            const active = s.index === index;
            return (
              <button
                key={s.index}
                onClick={() => onJump(s.index)}
                className={`relative max-w-[11rem] truncate rounded-full px-3 py-1.5 font-ui text-[0.875rem] font-medium transition-colors ${
                  active ? "text-ink" : "text-slate/80 hover:text-ink"
                }`}
                title={s.title}
              >
                <span className="mr-1.5 tabular-nums text-slate/60">{String(s.index + 1).padStart(2, "0")}</span>
                {s.title}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-0.5 h-[2px] bg-ochre"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <button
            onClick={onSearch}
            className="flex items-center gap-2 rounded-full border border-ink/80 bg-cream/70 px-3 py-2 font-ui text-[0.875rem] font-medium text-slate backdrop-blur hover:bg-paper"
            aria-label="Search slides and commands"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded-full border border-slate/30 px-1.5 text-[0.7rem] text-slate/70 sm:inline">⌘K</kbd>
          </button>

          <div className="flex overflow-hidden rounded-full border border-ink bg-ochre font-ui text-[0.875rem] font-medium text-ink shadow-[3px_3px_0_#1E1E1E]">
            <button onClick={onPresent} className="flex items-center gap-1.5 py-2 pr-2.5 pl-3.5 sm:pr-3 sm:pl-4 hover:bg-paper/25" title="Fullscreen (F)">
              <Play className="h-3.5 w-3.5 fill-current" />
              <span className="hidden sm:inline">Present</span>
            </button>
            <span className="w-px bg-ink/50" />
            <button onClick={onLoad} className="flex items-center gap-1.5 py-2 pr-3.5 pl-2.5 sm:pr-4 sm:pl-3 hover:bg-paper/25" title="Open a Markdown file and watch it for changes">
              <Upload className="h-4 w-4" />
              <span>Upload</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
