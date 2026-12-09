import type { SVGProps } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

const MINT_WAVE = [
  "M-100 760C200 640 420 700 700 520C980 340 1180 300 1540 120L1540 420C1240 520 1060 560 820 720C580 880 260 900 -100 980Z",
  "M-100 700C240 600 460 760 740 560C1000 380 1220 240 1540 160L1540 470C1220 560 1080 620 840 760C600 900 220 860 -100 940Z",
  "M-100 800C160 700 400 640 680 500C960 360 1160 360 1540 90L1540 380C1260 480 1040 520 800 690C560 860 300 940 -100 1000Z",
];
const MINT_ECHO = [
  "M-100 700C220 580 440 640 720 470C1000 300 1200 250 1540 70",
  "M-100 650C260 540 470 700 760 510C1020 340 1230 190 1540 110",
  "M-100 740C180 640 420 580 700 450C980 320 1170 310 1540 40",
];
const PEACH_TL = [
  "M-120 -80C260 -120 520 40 560 220C600 400 380 520 160 500C-40 480 -160 300 -120 -80Z",
  "M-120 -60C300 -100 600 80 600 260C600 440 360 560 140 540C-60 520 -170 280 -120 -60Z",
  "M-140 -100C220 -140 480 0 520 180C560 360 400 480 180 470C-20 460 -150 320 -140 -100Z",
];
const PEACH_BR = [
  "M1080 920C1100 760 1250 650 1400 670C1530 690 1590 800 1570 980C1400 1020 1200 1020 1080 920Z",
  "M1040 930C1080 740 1240 620 1410 640C1550 660 1600 790 1580 990C1390 1030 1170 1030 1040 930Z",
  "M1110 910C1120 780 1260 690 1390 700C1520 710 1580 810 1560 970C1410 1010 1220 1010 1110 910Z",
];
const MIST = [
  "M900 140C1060 60 1300 100 1360 260C1420 420 1300 600 1120 600C940 600 820 480 820 340C820 240 840 180 900 140Z",
  "M880 160C1040 40 1320 80 1390 250C1450 430 1320 630 1130 620C930 610 800 500 800 350C800 250 820 200 880 160Z",
  "M920 120C1080 80 1290 130 1340 280C1390 430 1280 580 1110 580C950 580 840 470 840 330C840 230 860 160 920 120Z",
];

/** Per-slide drift so the canvas recomposes as the reading moves on. */
const DRIFT = [
  { x: 0, y: 0, r: 0, s: 1 },
  { x: -60, y: 30, r: -3, s: 1.04 },
  { x: 40, y: -40, r: 2, s: 1.02 },
  { x: -30, y: -60, r: 4, s: 1.06 },
  { x: 70, y: 20, r: -2, s: 1 },
  { x: -10, y: 50, r: 1, s: 1.05 },
];

const loop = (d: string[]) => [...d, d[0]];

function Morph({ frames, duration, delay = 0, ...rest }: { frames: string[]; duration: number; delay?: number } & SVGProps<SVGPathElement>) {
  return (
    <motion.path
      initial={{ d: frames[0] }}
      animate={{ d: loop(frames) }}
      transition={{ duration, delay, ease: "easeInOut", repeat: Infinity }}
      {...(rest as object)}
    />
  );
}

export function LivingCanvas({ slide, mx, my }: { slide: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const d = DRIFT[slide % DRIFT.length];
  const px = useTransform(mx, (v) => v * -18);
  const py = useTransform(my, (v) => v * -12);
  const px2 = useTransform(mx, (v) => v * 26);
  const py2 = useTransform(my, (v) => v * 18);

  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden>
      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <motion.g style={{ x: px, y: py }}>
          <motion.g
            animate={{ x: d.x * 0.6, y: d.y * 0.6, rotate: -d.r }}
            transition={{ duration: 2.4, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformOrigin: "1100px 350px" }}
          >
            <Morph frames={MIST} duration={17} fill="#E4E6E8" />
          </motion.g>
          <motion.g
            animate={{ x: -d.x, y: -d.y, scale: d.s }}
            transition={{ duration: 2.4, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformOrigin: "0px 0px" }}
          >
            <Morph frames={PEACH_TL} duration={15} fill="#F8B69F" />
          </motion.g>
        </motion.g>

        <motion.g style={{ x: px2, y: py2 }}>
          <motion.g
            animate={{ x: d.x, y: d.y, rotate: d.r }}
            transition={{ duration: 2.4, ease: [0.4, 0, 0.2, 1] }}
            style={{ transformOrigin: "720px 600px" }}
          >
            <Morph frames={MINT_WAVE} duration={16} fill="#A4D8BE" />
            <Morph frames={MINT_ECHO} duration={16} fill="none" stroke="#1E1E1E" strokeWidth={1} strokeOpacity={0.35} />
            <Morph frames={MINT_ECHO} duration={18} delay={-6} fill="none" stroke="#4A4D57" strokeWidth={1} strokeOpacity={0.2} strokeDasharray="2 7" />
          </motion.g>
          <motion.g
            animate={{ x: d.y * 0.8, y: -d.x * 0.5 }}
            transition={{ duration: 2.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <Morph frames={PEACH_BR} duration={14} delay={-4} fill="#F8B69F" />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}
