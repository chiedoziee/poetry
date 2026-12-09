import type { ReactNode } from "react";
import { motion } from "framer-motion";

const INK = "#1E1E1E";
const SLATE = "#4A4D57";
const MINT = "#A4D8BE";
const PEACH = "#F8B69F";
const CREAM = "#F5F3DC";
const MIST = "#E4E6E8";
const OCHRE = "#D9A023";
const WHITE = "#FFFFFF";

type SceneProps = { className?: string };

const svgProps = (label: string, className = "") => ({
  viewBox: "0 0 420 540",
  className,
  role: "img" as const,
  "aria-label": label,
});

function Cloud({ x, y, s = 1, delay = 0 }: { x: number; y: number; s?: number; delay?: number }) {
  return (
    <g className="drift" style={{ animationDelay: `${delay}s` }}>
      <path
        transform={`translate(${x} ${y}) scale(${s})`}
        d="M0 0h78a14 14 0 0 0-12-22a20 20 0 0 0-34-10a16 16 0 0 0-28 8a12 12 0 0 0-4 24z"
        fill={WHITE}
        stroke={INK}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </g>
  );
}

function FlyingBird({ y, delay, dur = 24, s = 1.4 }: { y: number; delay: number; dur?: number; s?: number }) {
  return (
    <g className="fly" style={{ animationDelay: `${delay}s`, animationDuration: `${dur}s` }}>
      <g transform={`translate(0 ${y}) scale(${s})`}>
        <path className="flap" d="M0 0q7-8 14 0q7-8 14 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-3" y="-10" width="6" height="12" fill={SLATE} stroke={INK} strokeWidth="1" />
      <path d="M0 -70 18 -38H9L24 -10H-24L-9 -38H-18Z" fill={MINT} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}

/** Mountains over a still lake; `night` swaps the sun and clouds for a moon, stars and fireflies. */
export function LakeScene({ className, night = false }: SceneProps & { night?: boolean }) {
  return (
    <svg {...svgProps(night ? "Mountains and a lake under a crescent moon" : "Mountains reflected in a lake on a sunny day", className)}>
      <defs>
        <clipPath id="lake-clip">
          <path d="M0 388C80 380 340 384 420 390V472H0Z" />
        </clipPath>
      </defs>
      <rect width="420" height="540" fill={night ? SLATE : CREAM} />

      {night ? (
        <>
          {[
            [40, 60], [120, 40], [200, 90], [250, 30], [370, 60], [60, 150], [160, 140], [390, 170], [330, 200], [20, 230],
          ].map(([x, y], n) => (
            <circle key={n} cx={x} cy={y} r={n % 3 ? 1.5 : 2.2} fill={WHITE} className="twinkle" style={{ animationDelay: `${n * 0.37}s` }} />
          ))}
          <circle cx="300" cy="110" r="32" fill={WHITE} />
          <circle cx="315" cy="100" r="28" fill={SLATE} />
        </>
      ) : (
        <>
          <circle cx="306" cy="118" r="34" fill={OCHRE} stroke={INK} strokeWidth="1.2" />
          <Cloud x={40} y={110} />
          <Cloud x={230} y={70} s={0.7} delay={-8} />
          <FlyingBird y={170} delay={-4} />
          <FlyingBird y={200} delay={-11} s={1} dur={30} />
        </>
      )}

      {/* Ranges */}
      <path d="M0 332 70 222 118 270 190 158 262 262 312 202 420 318V392H0Z" fill={MIST} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M190 158 172 186 182 183 190 194 199 182 210 190ZM70 222 58 241 67 238 74 246 82 236ZM312 202 298 222 308 219 314 228 321 218 329 221Z" fill={WHITE} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
      <path d="M0 362C60 322 120 332 170 350 230 372 300 322 420 342V392H0Z" fill={MINT} stroke={INK} strokeWidth="1.2" />

      {/* Lake */}
      <path d="M0 388C80 380 340 384 420 390V472H0Z" fill={night ? INK : WHITE} stroke={INK} strokeWidth="1.2" />
      <g clipPath="url(#lake-clip)">
        <path d="M0 390C60 424 120 418 170 402 230 384 300 428 420 406V388H0Z" fill={MINT} opacity={night ? 0.25 : 0.45} />
        <ellipse cx={night ? 300 : 306} cy="430" rx="10" ry="34" fill={night ? WHITE : OCHRE} opacity="0.35" />
        <g className="shimmer" stroke={night ? WHITE : SLATE} strokeWidth="1.2" strokeLinecap="round" opacity="0.45">
          <path d="M40 412h30M120 428h22M210 418h40M300 446h28M80 452h36M250 462h20M350 424h26" />
        </g>
      </g>

      {/* Shore */}
      <path d="M0 470C90 455 200 462 280 470 340 476 390 466 420 462V540H0Z" fill={PEACH} stroke={INK} strokeWidth="1.2" />
      <Pine x={44} y={474} s={1.1} />
      <Pine x={92} y={482} s={0.8} />
      {[338, 352, 366, 380].map((x, n) => (
        <g key={x} className="sway" style={{ transformOrigin: `${x}px 480px`, animationDelay: `${-n}s`, animationDuration: "5s" }}>
          <path d={`M${x} 482q${n % 2 ? 6 : -4} -26 ${n % 2 ? 2 : -2} -48`} stroke={INK} strokeWidth="1.4" fill="none" />
          <rect x={x - 3 + (n % 2 ? 2 : -2)} y="430" width="6" height="16" rx="3" fill={n % 2 ? SLATE : OCHRE} stroke={INK} strokeWidth="0.8" />
        </g>
      ))}
      <path d="M150 500q4-10 8 0M180 512q4-10 8 0M230 498q4-10 8 0M270 515q4-10 8 0" stroke={INK} strokeWidth="1.1" fill="none" />
      {night &&
        [
          [150, 440], [200, 490], [260, 452], [320, 500], [110, 505],
        ].map(([x, y], n) => <circle key={n} cx={x} cy={y} r="2.4" fill={OCHRE} className="twinkle" style={{ animationDelay: `${n * 0.6}s` }} />)}
    </svg>
  );
}

function PerchedBird({ x, y, flip = false, delay = 0 }: { x: number; y: number; flip?: boolean; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1.45 : 1.45} 1.45)`}>
      <g className="peck" style={{ animationDelay: `${delay}s` }}>
        <path d="M-14 -4 -24 2 -12 3Z" fill={INK} />
        <ellipse cx="0" cy="-6" rx="12" ry="8" fill={INK} />
        <circle cx="10" cy="-14" r="6.5" fill={INK} />
        <path d="M16 -15 23 -13 16 -11Z" fill={OCHRE} />
        <circle cx="12" cy="-15.5" r="1.3" fill={WHITE} />
        <path d="M-3 -9q5 4 10 0" stroke={PEACH} strokeWidth="1.4" fill="none" />
        <path d="M-2 2v4M3 2v4" stroke={INK} strokeWidth="1.2" />
      </g>
    </g>
  );
}

/** A broad tree with birds perched on its branches and a couple more crossing the sky. */
export function BirdTreeScene({ className }: SceneProps) {
  return (
    <svg {...svgProps("A tree with birds perched on its branches", className)}>
      <rect width="420" height="540" fill={CREAM} />
      <circle cx="336" cy="86" r="28" fill={OCHRE} stroke={INK} strokeWidth="1.2" />
      <Cloud x={30} y={80} s={0.8} delay={-5} />
      <FlyingBird y={120} delay={-2} dur={22} />
      <FlyingBird y={150} delay={-9} s={1} dur={28} />

      <path d="M0 452C120 420 300 430 420 446V540H0Z" fill={MINT} stroke={INK} strokeWidth="1.2" />
      {[
        [40, 480, PEACH], [80, 500, OCHRE], [330, 486, PEACH], [370, 510, WHITE], [290, 505, OCHRE], [120, 520, WHITE],
      ].map(([x, y, c], n) => (
        <g key={n}>
          <path d={`M${x} ${Number(y) + 8}v-8`} stroke={INK} strokeWidth="1" />
          <circle cx={x} cy={y} r="4" fill={c as string} stroke={INK} strokeWidth="0.8" />
        </g>
      ))}

      <g className="sway" style={{ transformOrigin: "205px 452px", animationDuration: "10s" }}>
        {[
          [118, 222, 58], [205, 168, 72], [292, 214, 60], [160, 262, 50], [252, 266, 52],
        ].map(([cx, cy, r], n) => (
          <circle key={n} cx={cx} cy={cy} r={r} fill={MINT} stroke={INK} strokeWidth="1.3" />
        ))}
        {[
          [100, 200], [150, 150], [230, 140], [270, 190], [310, 236], [190, 230], [130, 260], [240, 280],
        ].map(([x, y], n) => (
          <circle key={n} cx={x} cy={y} r="4.5" fill={PEACH} stroke={INK} strokeWidth="0.8" />
        ))}
        <path
          d="M186 452C194 400 192 350 184 310 178 280 160 268 92 268M190 320C200 300 230 286 334 282M188 300C182 262 168 220 158 190M196 330C210 300 214 260 226 220"
          stroke={INK}
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M178 452C188 400 186 350 178 312H198C206 350 206 400 214 452Z" fill={SLATE} stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <PerchedBird x={106} y={266} delay={-0.5} />
        <PerchedBird x={318} y={280} flip delay={-2.1} />
        <PerchedBird x={160} y={190} flip delay={-1.2} />
      </g>
    </svg>
  );
}

function Sheep({ x, y, flip = false, delay = 0 }: { x: number; y: number; flip?: boolean; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1.3 : 1.3} 1.3)`}>
      <path d="M-14 10v14M-4 12v14M10 12v14M18 10v14" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M-22 4a10 10 0 0 1 6-16 12 12 0 0 1 20-6 12 12 0 0 1 18 4 10 10 0 0 1 6 16 10 10 0 0 1-12 12H-8a10 10 0 0 1-14-10Z"
        fill={WHITE}
        stroke={INK}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <g className="graze" style={{ animationDelay: `${delay}s`, transformOrigin: "-20px -2px" }}>
        <ellipse cx="-28" cy="2" rx="7.5" ry="10" fill={INK} />
        <path d="M-34 -4l-6-3M-22 -4l5-3" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="-30" cy="0" r="1.2" fill={WHITE} />
      </g>
    </g>
  );
}

/** Rolling farmland: a barn on the hill, a fence, and two grazing sheep. */
export function PastureScene({ className }: SceneProps) {
  return (
    <svg {...svgProps("Rolling hills with a barn, a fence and grazing sheep", className)}>
      <rect width="420" height="540" fill={MIST} />
      <circle cx="92" cy="104" r="30" fill={OCHRE} stroke={INK} strokeWidth="1.2" />
      <Cloud x={200} y={96} s={0.9} />
      <Cloud x={300} y={160} s={0.6} delay={-10} />

      <path d="M0 302C100 252 220 262 300 290 350 306 390 300 420 290V400H0Z" fill={MINT} stroke={INK} strokeWidth="1.2" />
      <g transform="translate(300 266)">
        <rect x="-26" y="-4" width="52" height="38" fill={PEACH} stroke={INK} strokeWidth="1.2" />
        <path d="M-32 -2 0 -30 32 -2Z" fill={SLATE} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="-9" y="12" width="18" height="22" fill={WHITE} stroke={INK} strokeWidth="1" />
        <path d="M-9 12l18 22M9 12-9 34" stroke={INK} strokeWidth="0.9" />
        <circle cx="0" cy="-12" r="4" fill={WHITE} stroke={INK} strokeWidth="0.9" />
      </g>
      <Pine x={60} y={290} s={0.7} />
      <Pine x={86} y={296} s={0.55} />

      <path d="M0 366C120 336 260 346 420 334V440H0Z" fill={PEACH} stroke={INK} strokeWidth="1.2" />
      <path d="M20 380C140 356 270 362 400 352M10 400C140 376 270 382 410 372M0 420C130 398 270 402 420 394" stroke={INK} strokeWidth="0.9" opacity="0.3" fill="none" />

      <path d="M0 432C140 412 280 422 420 410V540H0Z" fill={CREAM} stroke={INK} strokeWidth="1.2" />
      <g stroke={INK} strokeWidth="1.6" strokeLinecap="round">
        {Array.from({ length: 10 }, (_, n) => 10 + n * 45).map((x) => (
          <path key={x} d={`M${x} ${438 - x * 0.03}v-30`} />
        ))}
        <path d="M0 418 420 406M0 430 420 418" strokeWidth="1.2" />
      </g>
      <Sheep x={130} y={480} delay={-1} />
      <Sheep x={290} y={500} flip delay={-3} />
      <path d="M60 512q4-10 8 0M210 520q4-10 8 0M360 470q4-10 8 0M380 520q4-10 8 0" stroke={INK} strokeWidth="1.1" fill="none" />
    </svg>
  );
}

const TRUNK = "M210 476V352";
const LEFT_1 = "M210 352C182 324 152 302 132 272";
const LEFT_2 = "M132 272C112 234 102 194 98 156";
const RIGHT_1 = "M210 352C240 322 270 300 290 264";
const RIGHT_2 = "M290 264C310 226 320 190 326 152";

const grow = (delay: number, duration = 0.8) => ({
  initial: { pathLength: 0 },
  animate: { pathLength: 1 },
  transition: { delay, duration, ease: [0.4, 0, 0.2, 1] as const },
});

function Node({ x, y, delay, children }: { x: number; y: number; delay: number; children: ReactNode }) {
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 260, damping: 18 }}
      style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}
    >
      {children}
    </motion.g>
  );
}

function Word({ x, y, anchor = "middle", children }: { x: number; y: number; anchor?: "start" | "middle" | "end"; children: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily="Playfair Display, Georgia, serif"
      fontStyle="italic"
      fontWeight="700"
      fontSize="26"
      fill={SLATE}
      stroke={CREAM}
      strokeWidth="6"
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {children}
    </text>
  );
}

/** "tree" branching into house → book and fruit → seed, drawn as a growing tree. */
export function LineageTree({ className }: SceneProps) {
  return (
    <svg {...svgProps("A tree whose branches lead from tree to house to book, and from tree to fruit to seed", className)}>
      <rect width="420" height="540" fill={CREAM} />
      <path d="M0 474C140 458 280 462 420 468V540H0Z" fill={MINT} stroke={INK} strokeWidth="1.2" />
      <path d="M210 476c-10 12-26 18-40 20M210 476c12 12 28 16 44 18M210 476c0 14-4 24-10 32" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />

      <motion.path d={TRUNK} stroke={INK} strokeWidth="14" strokeLinecap="round" fill="none" {...grow(0.1)} />
      <motion.path d={LEFT_1} stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" {...grow(0.9)} />
      <motion.path d={RIGHT_1} stroke={INK} strokeWidth="8" strokeLinecap="round" fill="none" {...grow(0.9)} />
      <motion.path d={LEFT_2} stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" {...grow(1.8)} />
      <motion.path d={RIGHT_2} stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" {...grow(1.8)} />

      {/* Sap carrying the lineage upward */}
      {[TRUNK.replace("V352", "V352 ") + LEFT_1.slice(8) + LEFT_2.slice(8), TRUNK + RIGHT_1.slice(8) + RIGHT_2.slice(8)].map((d, n) => (
        <circle key={n} r="3.2" fill={OCHRE} stroke={INK} strokeWidth="0.8" opacity="0">
          <animate attributeName="opacity" values="0;1;1;0" dur="3.6s" begin={`${2.8 + n * 1.8}s`} repeatCount="indefinite" />
          <animateMotion path={d} dur="3.6s" begin={`${2.8 + n * 1.8}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* Leaves */}
      {[
        [178, 318, -40], [160, 300, 30], [250, 318, 40], [268, 296, -30], [116, 220, -20], [108, 188, 30], [306, 214, 20], [318, 182, -30],
      ].map(([x, y, r], n) => (
        <Node key={n} x={x} y={y} delay={1.5 + n * 0.08}>
          <ellipse cx={x} cy={y} rx="7" ry="13" transform={`rotate(${r} ${x} ${y})`} fill={MINT} stroke={INK} strokeWidth="1" />
        </Node>
      ))}

      <Node x={210} y={414} delay={0.6}>
        <circle cx="210" cy="414" r="6" fill={OCHRE} stroke={INK} strokeWidth="1.2" />
        <Word x={228} y={423} anchor="start">tree</Word>
      </Node>

      <Node x={132} y={272} delay={1.6}>
        <path d="M120 270h24v18h-24Z" fill={PEACH} stroke={INK} strokeWidth="1.2" />
        <path d="M116 271 132 256 148 271Z" fill={SLATE} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <rect x="129" y="278" width="6" height="10" fill={WHITE} stroke={INK} strokeWidth="0.8" />
        <Word x={108} y={286} anchor="end">house</Word>
      </Node>

      <Node x={98} y={156} delay={2.5}>
        <path d="M98 148c-8-5-16-6-24-4v20c8-2 16-1 24 4 8-5 16-6 24-4v-20c-8-2-16-1-24 4Z" fill={WHITE} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M98 148v20" stroke={INK} strokeWidth="1" />
        <Word x={98} y={130}>book</Word>
      </Node>

      <Node x={290} y={264} delay={1.6}>
        <circle cx="290" cy="266" r="12" fill={PEACH} stroke={INK} strokeWidth="1.2" />
        <path d="M290 254c2-6 8-8 12-6-2 5-7 7-12 6Z" fill={MINT} stroke={INK} strokeWidth="0.9" />
        <Word x={312} y={274} anchor="start">fruit</Word>
      </Node>

      <Node x={326} y={152} delay={2.5}>
        <path d="M326 140c6 8 8 14 6 18a6.5 6.5 0 0 1-12 0c-2-4 0-10 6-18Z" fill={OCHRE} stroke={INK} strokeWidth="1.2" />
        <Word x={326} y={128}>seed</Word>
      </Node>
    </svg>
  );
}
