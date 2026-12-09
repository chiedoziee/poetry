import { motion } from "framer-motion";

const INK = "#1E1E1E";
const SLATE = "#4A4D57";
const MINT = "#A4D8BE";
const PEACH = "#F8B69F";
const CREAM = "#F5F3DC";
const OCHRE = "#D9A023";
const WHITE = "#FFFFFF";

const LEAVES = [
  { base: [120, 316], rot: -82, s: 0.66, stem: "M168 364 Q140 342 120 316", delay: -1.2, dur: 7.8 },
  { base: [94, 248], rot: -48, s: 0.95, stem: "M169 364 Q138 300 94 248", delay: -3.1, dur: 8.6 },
  { base: [150, 196], rot: -14, s: 1.06, stem: "M170 364 Q160 280 150 196", delay: 0, dur: 9.4 },
  { base: [216, 214], rot: 24, s: 1, stem: "M172 364 Q202 290 216 214", delay: -4.4, dur: 8.2 },
  { base: [256, 292], rot: 64, s: 0.84, stem: "M174 364 Q232 332 256 292", delay: -2.2, dur: 7.2 },
];

/** A potted-monstera still life whose sun crosses the window as the reading progresses (0 → 1). */
export function Botanical({ progress = 0, className = "" }: { progress?: number; className?: string }) {
  const p = Math.min(1, Math.max(0, progress));
  const sunX = 112 + p * 196;
  const sunY = 176 - Math.sin(p * Math.PI) * 92;
  const night = p > 0.9;

  return (
    <svg viewBox="0 0 420 540" className={className} role="img" aria-label="A monstera in a terracotta pot by a window, two cacti, a peeking cat and a sleeping dog">
      <defs>
        <clipPath id="arch">
          <path d="M70 470V190a140 140 0 0 1 280 0v280Z" />
        </clipPath>
        <pattern id="terracotta" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
          <circle cx="2" cy="2" r="0.9" fill={SLATE} opacity="0.55" />
          <path d="M6 7h3" stroke={SLATE} strokeWidth="0.7" opacity="0.4" />
        </pattern>
        <pattern id="tiles" width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill={CREAM} />
          <path d="M15 2 28 15 15 28 2 15Z" fill={PEACH} stroke={INK} strokeWidth="0.6" strokeOpacity="0.5" />
          <circle cx="15" cy="15" r="1.4" fill={OCHRE} />
        </pattern>
        <mask id="leaf-cuts" maskContentUnits="userSpaceOnUse">
          <rect x="-80" y="-120" width="160" height="140" fill="white" />
          <g stroke="black" strokeWidth="6" strokeLinecap="round">
            <path d="M-60 -28 -15 -38M-62 -56 -14 -62M-46 -84 -12 -82M60 -28 15 -38M62 -56 14 -62M46 -84 12 -82" />
          </g>
          <ellipse cx="-24" cy="-22" rx="3.5" ry="6" fill="black" />
          <ellipse cx="25" cy="-24" rx="3.5" ry="6" fill="black" />
        </mask>
        <g id="leaf">
          <g mask="url(#leaf-cuts)">
            <path
              d="M0 -6C-12 4-46 4-56-26C-64-58-38-98 0-104C38-98 64-58 56-26C46 4 12 4 0-6Z"
              fill={MINT}
              stroke={INK}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
          <path d="M0 -6Q2 -55 0 -100" stroke={INK} strokeWidth="1" opacity="0.7" fill="none" />
        </g>
      </defs>

      {/* Window */}
      <path d="M70 470V190a140 140 0 0 1 280 0v280Z" fill={CREAM} />
      <g clipPath="url(#arch)">
        <motion.circle
          r="26"
          initial={false}
          animate={{ cx: sunX, cy: sunY, fill: night ? WHITE : OCHRE }}
          transition={{ duration: 2.2, ease: [0.4, 0, 0.2, 1] }}
        />
        <motion.circle
          r="22"
          fill={CREAM}
          initial={false}
          animate={{ cx: sunX + 12, cy: sunY - 6, opacity: night ? 1 : 0 }}
          transition={{ duration: 2.2, ease: [0.4, 0, 0.2, 1] }}
        />
        <path d="M70 120c40-14 70 6 110-6s60-12 90 0" stroke={SLATE} strokeWidth="1" fill="none" opacity="0.35" />
      </g>
      <path d="M70 470V190a140 140 0 0 1 280 0v280M210 50v420M70 262h280" stroke={INK} strokeWidth="1.3" fill="none" />

      {/* Floor of terracotta tiles */}
      <rect x="0" y="470" width="420" height="70" fill="url(#tiles)" />
      <path d="M0 470h420" stroke={INK} strokeWidth="1.3" />

      {/* Sleeping dog */}
      <g className="breathe">
        <path
          d="M14 470c-4-16 6-30 30-32 20-2 44 2 58 12 8 6 10 14 8 20Z"
          fill={SLATE}
          stroke={INK}
          strokeWidth="1.2"
        />
        <path d="M110 466c8-2 14-8 14-16" stroke={SLATE} strokeWidth="5" strokeLinecap="round" fill="none" />
        <ellipse cx="26" cy="452" rx="15" ry="12" fill={SLATE} stroke={INK} strokeWidth="1.2" />
        <path d="M16 446c-8 4-10 14-6 20 4-2 8-8 8-16Z" fill={INK} />
        <path d="M26 456q4 3 8 0" stroke={CREAM} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <circle cx="13" cy="456" r="2" fill={INK} />
      </g>

      {/* Cat peeking from behind the pot */}
      <g>
        <path
          d="M214 418c-4-14-2-30 6-38l-2-20 14 12c6-2 14-2 20 0l14-12-2 20c8 8 10 24 6 38Z"
          fill={INK}
        />
        <path d="M222 366l6 7M262 366l-6 7" stroke={PEACH} strokeWidth="2" strokeLinecap="round" />
        <g className="blink">
          <ellipse cx="231" cy="392" rx="5" ry="5.5" fill={OCHRE} />
          <ellipse cx="253" cy="392" rx="5" ry="5.5" fill={OCHRE} />
          <ellipse cx="231" cy="392" rx="1.3" ry="4.2" fill={INK} />
          <ellipse cx="253" cy="392" rx="1.3" ry="4.2" fill={INK} />
        </g>
        <path d="M239 402l3 2 3-2" stroke={PEACH} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M250 405l22-3M250 409l21 3" stroke={CREAM} strokeWidth="0.8" opacity="0.8" />
      </g>

      {/* Monstera */}
      {LEAVES.map((l, n) => (
        <g
          key={n}
          className="sway"
          style={{ transformOrigin: "171px 366px", animationDelay: `${l.delay}s`, animationDuration: `${l.dur}s` }}
        >
          <path d={l.stem} stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d={l.stem} stroke={MINT} strokeWidth="1" fill="none" strokeLinecap="round" />
          <use href="#leaf" transform={`translate(${l.base[0]} ${l.base[1]}) rotate(${l.rot}) scale(${l.s})`} />
        </g>
      ))}

      {/* Terracotta pot */}
      <path d="M118 380h104l-22 88h-60Z" fill={PEACH} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M118 380h104l-22 88h-60Z" fill="url(#terracotta)" />
      <path d="M124 404l10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 6-5" stroke={SLATE} strokeWidth="1.2" fill="none" />
      <rect x="110" y="358" width="120" height="22" fill={PEACH} stroke={INK} strokeWidth="1.4" />
      <path d="M110 364h120" stroke={CREAM} strokeWidth="2" />
      <ellipse cx="222" cy="357" rx="9" ry="6" fill={INK} />
      <path d="M218 355v4M222 354v5M226 355v4" stroke={SLATE} strokeWidth="0.9" />

      {/* Saguaro in a small pot */}
      <g className="sway" style={{ transformOrigin: "310px 424px", animationDuration: "11s" }}>
        <path
          d="M298 422V344a12 12 0 0 1 24 0v78ZM298 392h-12a8 8 0 0 1-8-8v-22a6 6 0 0 1 12 0v18h8M322 378h12a7 7 0 0 0 7-7v-14a6 6 0 0 0-12 0v9h-7"
          fill={MINT}
          stroke={INK}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M310 340v80" stroke={INK} strokeWidth="0.8" opacity="0.5" />
        <g stroke={SLATE} strokeWidth="1" strokeLinecap="round">
          <path d="M302 352l-3-2M302 372l-3-2M302 396l-3-2M318 360l3-2M318 384l3-2M318 406l3-2M282 368l-3-1M337 362l3-1" />
        </g>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="310" cy="326" rx="3.4" ry="6" fill={OCHRE} stroke={INK} strokeWidth="0.8" transform={`rotate(${a} 310 332)`} />
        ))}
        <circle cx="310" cy="332" r="2.6" fill={PEACH} stroke={INK} strokeWidth="0.8" />
      </g>
      <path d="M286 432h48l-6 36h-36Z" fill={PEACH} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M286 432h48l-6 36h-36Z" fill="url(#terracotta)" />
      <rect x="282" y="420" width="56" height="12" fill={PEACH} stroke={INK} strokeWidth="1.4" />

      {/* Barrel cactus */}
      <circle cx="378" cy="424" r="22" fill={MINT} stroke={INK} strokeWidth="1.4" />
      <path d="M378 402v44M368 404q-6 20 0 40M388 404q6 20 0 40" stroke={INK} strokeWidth="0.8" opacity="0.55" fill="none" />
      <g stroke={SLATE} strokeWidth="1" strokeLinecap="round">
        <path d="M362 418l-4-2M362 432l-4 1M394 418l4-2M394 432l4 1M378 410v-4" />
      </g>
      <path d="M358 446h40l-4 22h-32Z" fill={CREAM} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M362 456h32" stroke={OCHRE} strokeWidth="2" />
    </svg>
  );
}
