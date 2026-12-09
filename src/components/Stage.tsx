import type { ReactNode } from "react";
import { AnimatePresence, motion, useTransform, type MotionValue, type Variants } from "framer-motion";
import type { FlowBlock, Slide } from "../lib/markdown";
import type { Layout } from "../lib/reveal";
import { Botanical } from "./Botanical";
import { RevealText } from "./RevealText";
import { BirdTreeScene, LakeScene, LineageTree, PastureScene } from "./Scenes";

type Props = {
  slide: Slide;
  total: number;
  layout: Layout;
  count: number;
  window: number;
  done: boolean;
  mx: MotionValue<number>;
  my: MotionValue<number>;
};

type Render = (id: string) => ReactNode;

const EASE = [0.2, 0.7, 0.2, 1] as const;

const VERSE = "font-verse text-[clamp(1.15rem,1.4vw,1.32rem)] leading-[1.65] whitespace-pre-line text-ink";

const rise: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  show: (i: number = 0) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.75, ease: EASE, delay: i * 0.08 } }),
  exit: { opacity: 0, y: -18, filter: "blur(6px)", transition: { duration: 0.28, ease: "easeIn" } },
};

const card: Variants = {
  hidden: (tilt: number) => ({ opacity: 0, y: 70, rotate: tilt + 5 }),
  show: (tilt: number) => ({ opacity: 1, y: 0, rotate: tilt, transition: { type: "spring", stiffness: 120, damping: 16, delay: 0.15 + Math.abs(tilt) * 0.1 } }),
  exit: (tilt: number) => ({ opacity: 0, y: 30, rotate: tilt - 3, transition: { duration: 0.25, ease: "easeIn" } }),
};

const SCENES: Record<string, (p: { progress: number }) => ReactNode> = {
  room: ({ progress }) => <Botanical progress={progress} className="block h-auto w-full" />,
  lake: () => <LakeScene className="block h-auto w-full" />,
  night: () => <LakeScene night className="block h-auto w-full" />,
  birds: () => <BirdTreeScene className="block h-auto w-full" />,
  pasture: () => <PastureScene className="block h-auto w-full" />,
  lineage: () => <LineageTree className="block h-auto w-full" />,
};

type Visual = { id: string; node: ReactNode; backdrop: string; wide?: boolean } | null;

function pickVisual(slide: Slide, progress: number): Visual {
  if (slide.layout === "flow") return null;
  const [first] = slide.images;
  if (first) {
    return {
      id: `img:${first.src}`,
      node: <img src={first.src} alt={first.alt} className="block h-auto w-full" draggable={false} />,
      backdrop: "bg-paper",
      wide: true,
    };
  }
  const name = slide.scene ?? "room";
  const scene = SCENES[name];
  if (!scene) return null;
  return { id: `scene:${name}`, node: scene({ progress }), backdrop: name === "room" ? "bg-peach" : "bg-cream" };
}

function activeTrack(layout: Layout, count: number, done: boolean) {
  if (done) return null;
  let id: string | null = layout.order[0] ?? null;
  for (const k of layout.order) if (layout.tracks[k].start <= count) id = k;
  return id;
}

export function Stage(props: Props) {
  const { slide, total, layout, count, window, done } = props;
  const active = activeTrack(layout, count, done);
  const T: Render = (id) => <RevealText track={layout.tracks[id]} count={count} window={window} caret={active === id} />;
  const started = (id: string) => (layout.tracks[id]?.start ?? Infinity) < count;
  const progress = total > 1 ? slide.index / (total - 1) : 0;

  if (slide.layout === "flow") return <FlowStage {...props} T={T} started={started} />;
  if (slide.layout === "pairs") return <PairsStage {...props} T={T} started={started} />;
  const visual = pickVisual(slide, progress);
  if (slide.layout === "center") return <CenterStage {...props} T={T} started={started} visual={visual} />;
  return <StandardStage {...props} T={T} started={started} visual={visual} />;
}

function Header({
  slide,
  layout,
  T,
  wide = false,
  center = false,
  compact = false,
}: {
  slide: Slide;
  layout: Layout;
  T: Render;
  wide?: boolean;
  center?: boolean;
  compact?: boolean;
}) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={slide.index} initial="hidden" animate="show" exit="exit" className={center ? "text-center" : ""}>
        {layout.tracks.kicker && (
          <motion.div
            variants={rise}
            custom={0}
            className={`mb-5 flex items-center gap-3 font-ui text-[0.8rem] font-medium tracking-[0.22em] text-slate uppercase ${center ? "justify-center" : ""}`}
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-ochre" />
            <span>{T("kicker")}</span>
            <span className="h-px w-16 bg-ink/30" />
          </motion.div>
        )}
        {layout.tracks.h1 && (
          <motion.h1
            variants={rise}
            custom={1}
            className={`font-display ${compact ? "text-[clamp(2.4rem,4.4vw,4rem)]" : "text-[clamp(2.75rem,5.6vw,5.25rem)]"} leading-[1.05] font-bold tracking-[-0.01em] text-balance text-slate ${wide ? "max-w-[18ch]" : ""} ${center ? "mx-auto" : ""}`}
          >
            {T("h1")}
          </motion.h1>
        )}
        {layout.tracks.h2 && (
          <motion.h2
            variants={rise}
            custom={2}
            className={`${compact ? "mt-2 text-[clamp(1.4rem,2.2vw,2.2rem)]" : "mt-5 text-[clamp(1.6rem,2.7vw,2.75rem)]"} max-w-[34ch] font-display leading-[1.12] font-bold text-balance text-ink/80 italic ${center ? "mx-auto" : ""}`}
          >
            {T("h2")}
          </motion.h2>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function StandardStage({ slide, layout, T, started, visual, mx, my }: Props & { T: Render; started: (id: string) => boolean; visual: Visual }) {
  const frameX = useTransform(mx, (v) => v * 10);
  const frameY = useTransform(my, (v) => v * 8);
  const panelX = useTransform(mx, (v) => v * -6);
  const panelY = useTransform(my, (v) => v * -6);
  const textX = useTransform(mx, (v) => v * -4);

  const underText = slide.cards !== "visual";
  const row = slide.cards === "row";
  const cards = (
    <AnimatePresence mode="wait">
      <motion.div
        key={slide.index}
        className={`relative ${row ? "mt-6 grid items-start gap-6 sm:grid-cols-2 sm:gap-8" : underText || visual?.wide ? "mt-10" : visual ? "mt-2 lg:-mt-16 lg:pr-2" : ""}`}
      >
        {slide.quotes.map((q, n) => (
          <QuoteCard
            key={n}
            T={T}
            quoteId={`quote-${n}`}
            citeId={q.cite ? `cite-${n}` : undefined}
            citeStarted={started(`cite-${n}`)}
            tone={n === 0 ? "bg-mint" : "bg-mist"}
            tilt={row ? (n === 0 ? -2 : 1.8) : n === 0 ? -1.4 : 1.2}
            depth={n === 0 ? 18 : 30}
            className={
              row
                ? n === 0
                  ? "z-20"
                  : "z-10 sm:mt-10"
                : underText
                ? n === 0
                  ? "z-20 w-[min(100%,32rem)] lg:ml-8"
                  : "z-10 mt-5 ml-8 w-[min(100%,30rem)] lg:ml-20"
                : visual?.wide
                ? n === 0
                  ? "z-20 lg:ml-6 lg:w-[min(28rem,92%)]"
                  : "z-10 mt-6 lg:-mt-2 lg:ml-12 lg:w-[min(26rem,86%)]"
                : visual
                ? n === 0
                  ? "z-20 lg:ml-[30%] lg:w-[min(25rem,70%)]"
                  : "z-10 mt-6 lg:-mt-4 lg:ml-3 lg:w-[min(24rem,68%)]"
                : n === 0
                  ? "z-20"
                  : "z-10 mt-6 lg:-mt-2 lg:ml-12"
            }
            mx={mx}
            my={my}
          />
        ))}
      </motion.div>
    </AnimatePresence>
  );

  const textCols = visual ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-7 lg:col-start-1";

  return (
    <main className="relative z-10 mx-auto max-w-[1440px] px-5 pt-24 pb-36 sm:px-8 lg:px-10 lg:pt-28">
      <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-y-8">
        <motion.section style={{ x: textX }} className={`${textCols} lg:row-start-1 lg:pt-6`}>
          <Header slide={slide} layout={layout} T={T} />
        </motion.section>

        {visual ? (
          <section className="relative lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <div className={`relative mx-auto lg:mx-0 lg:ml-6 ${visual.wide ? "w-[min(100%,380px)] xl:w-[420px]" : "w-[min(100%,330px)] xl:w-[360px]"}`}>
              <Framed visual={visual} panelX={panelX} panelY={panelY} frameX={frameX} frameY={frameY} />
            </div>
            {!underText && cards}
          </section>
        ) : (
          !underText && <section className="relative lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:pt-10">{cards}</section>
        )}

        <section className={`${textCols} lg:row-start-2`}>
          <AnimatePresence mode="wait">
            <motion.div key={slide.index} initial="hidden" animate="show" exit="exit" variants={rise} custom={3}>
              <Body slide={slide} T={T} />
              {slide.images.slice(1).map((img, n) => (
                <Pinned key={img.src} img={img} tilt={n % 2 ? -1.5 : 1.5} mx={mx} my={my} />
              ))}
            </motion.div>
          </AnimatePresence>
          {underText && cards}
        </section>
      </div>
    </main>
  );
}

function Body({ slide, T, center = false }: { slide: Slide; T: Render; center?: boolean }) {
  if (!slide.body.length) return null;
  return (
    <div className={center ? "mx-auto max-w-[40rem] text-center" : "relative max-w-[42rem] border-l border-ink/25 pl-6 sm:pl-8"}>
      {!center && <span className="absolute top-0 -left-[5px] h-[9px] w-[9px] rounded-full border border-ink bg-ochre" aria-hidden />}
      <div className={VERSE}>
        {slide.body.map((b, n) => {
          const id = `body-${n}`;
          if (b.kind === "subhead")
            return (
              <h3 key={n} className="mt-8 mb-3 font-display text-[1.75rem] font-bold text-slate first:mt-0">
                {T(id)}
              </h3>
            );
          if (b.kind === "quote")
            return (
              <blockquote key={n} className="mb-6 border-l-2 border-ochre pl-4 italic">
                {T(id)}
              </blockquote>
            );
          return (
            <p key={n} className="mb-6 last:mb-0">
              {T(id)}
            </p>
          );
        })}
      </div>
    </div>
  );
}

function Framed({
  visual,
  panelX,
  panelY,
  frameX,
  frameY,
}: {
  visual: NonNullable<Visual>;
  panelX: MotionValue<number>;
  panelY: MotionValue<number>;
  frameX: MotionValue<number>;
  frameY: MotionValue<number>;
}) {
  const content = (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={visual.id}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        {visual.node}
      </motion.div>
    </AnimatePresence>
  );
  return (
    <>
      <motion.div style={{ x: panelX, y: panelY }} className="absolute inset-0 translate-x-4 translate-y-4 border border-ink bg-mint" aria-hidden />
      <motion.div style={{ x: frameX, y: frameY }} className={`relative overflow-hidden border border-ink ${visual.backdrop}`}>
        {content}
      </motion.div>
    </>
  );
}

type Img = { src: string; alt: string };

/** An additional slide image, framed and pinned beneath the text. */
function Pinned({ img, tilt, mx, my }: { img: Img; tilt: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * -14);
  const y = useTransform(my, (v) => v * -10);
  return (
    <motion.figure style={{ x, y, rotate: tilt }} className="relative mt-10 w-[min(100%,26rem)] sm:ml-8">
      <div className="absolute inset-0 translate-x-3 translate-y-3 border border-ink bg-mint" aria-hidden />
      <div className="relative border border-ink bg-paper">
        <img src={img.src} alt={img.alt} className="block h-auto w-full" draggable={false} />
      </div>
    </motion.figure>
  );
}

/** Centred composition: headline, then the picture large in the middle, then any text and cards. */
function CenterStage({ slide, layout, T, started, visual, mx, my }: Props & { T: Render; started: (id: string) => boolean; visual: Visual }) {
  const frameX = useTransform(mx, (v) => v * 10);
  const frameY = useTransform(my, (v) => v * 8);
  const panelX = useTransform(mx, (v) => v * -6);
  const panelY = useTransform(my, (v) => v * -6);
  return (
    <main className="relative z-10 mx-auto max-w-[1440px] px-5 pt-24 pb-36 sm:px-8 lg:px-10 lg:pt-28">
      <Header slide={slide} layout={layout} T={T} center />
      {visual && (
        <div className="relative mx-auto mt-10 w-[min(100%,440px)]">
          <Framed visual={visual} panelX={panelX} panelY={panelY} frameX={frameX} frameY={frameY} />
        </div>
      )}
      <AnimatePresence mode="wait">
        <motion.div key={slide.index} initial="hidden" animate="show" exit="exit" variants={rise} custom={3} className="mt-12">
          <Body slide={slide} T={T} center />
          {slide.quotes.length > 0 && (
            <div className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-6">
              {slide.quotes.map((q, n) => (
                <QuoteCard
                  key={n}
                  T={T}
                  quoteId={`quote-${n}`}
                  citeId={q.cite ? `cite-${n}` : undefined}
                  citeStarted={started(`cite-${n}`)}
                  tone={n === 0 ? "bg-mint" : "bg-mist"}
                  tilt={n === 0 ? -1.2 : 1.2}
                  depth={n === 0 ? 16 : 26}
                  className={`w-[min(100%,24rem)] ${n === 1 ? "sm:mt-8" : ""}`}
                  mx={mx}
                  my={my}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

/** Picture-less layout: the headline spans the page and each `##` section becomes a staggered column. */
function FlowStage({ slide, layout, T, started, mx, my }: Props & { T: Render; started: (id: string) => boolean }) {
  const textX = useTransform(mx, (v) => v * -4);

  const sections: { blocks: { block: FlowBlock; n: number }[] }[] = [{ blocks: [] }];
  slide.flow.forEach((block, n) => {
    if (block.kind === "section" && sections[sections.length - 1].blocks.length) sections.push({ blocks: [] });
    sections[sections.length - 1].blocks.push({ block, n });
  });
  const visible = sections.filter((s) => s.blocks.length);

  return (
    <main className="relative z-10 mx-auto max-w-[1440px] px-5 pt-24 pb-36 sm:px-8 lg:px-10 lg:pt-28">
      <motion.section style={{ x: textX }} className="lg:pt-6">
        <Header slide={slide} layout={layout} T={T} wide />
      </motion.section>

      <AnimatePresence mode="wait">
        <motion.div
          key={slide.index}
          initial="hidden"
          animate="show"
          exit="exit"
          className={`mt-8 grid grid-cols-1 gap-x-16 gap-y-14 lg:mt-8 ${visible.length > 1 ? "lg:grid-cols-2" : "max-w-3xl"}`}
        >
          {visible.map((section, si) => {
            let quoteCount = 0;
            return (
            <motion.div key={si} variants={rise} custom={3 + si} className={si % 2 === 1 ? "lg:-mt-24" : ""}>
              {section.blocks.map(({ block, n }) => {
                if (block.kind === "section")
                  return (
                    <h2 key={n} className="mb-5 font-display text-[clamp(1.75rem,2.6vw,2.6rem)] leading-[1.1] font-bold text-balance text-slate">
                      {T(`flow-${n}`)}
                    </h2>
                  );
                if (block.kind === "quote") {
                  const q = quoteCount++;
                  const odd = q % 2 === 1;
                  return (
                    <QuoteCard
                      key={n}
                      T={T}
                      quoteId={`flow-${n}`}
                      citeId={block.cite ? `flowcite-${n}` : undefined}
                      citeStarted={started(`flowcite-${n}`)}
                      tone={odd ? "bg-mist" : "bg-mint"}
                      tilt={odd ? 1.1 : -1.2}
                      depth={odd ? 26 : 16}
                      className={`mb-2 w-[min(100%,30rem)] ${odd ? "z-10 -mt-1 ml-6 sm:ml-14" : "z-20 mt-6"}`}
                      mx={mx}
                      my={my}
                    />
                  );
                }
                return (
                  <p key={n} className={`${VERSE} mb-6 max-w-[38rem]`}>
                    {T(`flow-${n}`)}
                  </p>
                );
              })}
            </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

/** Each list item in its own column, coupled with the image or quote card in the same position. */
function PairsStage({ slide, layout, T, started, mx, my }: Props & { T: Render; started: (id: string) => boolean }) {
  const textX = useTransform(mx, (v) => v * -4);
  const n = slide.body.length;
  const cols = n >= 3 ? "lg:grid-cols-3" : n === 2 ? "lg:grid-cols-2" : "";
  return (
    <main className="relative z-10 mx-auto max-w-[1440px] px-5 pt-24 pb-32 sm:px-8 lg:px-10">
      <motion.section style={{ x: textX }}>
        <Header slide={slide} layout={layout} T={T} compact />
      </motion.section>
      <AnimatePresence mode="wait">
        <motion.div key={slide.index} initial="hidden" animate="show" exit="exit" className={`mt-8 grid grid-cols-1 items-start gap-x-12 gap-y-12 ${cols}`}>
          {slide.body.map((_, i) => {
            const img = slide.images[i];
            const q = slide.quotes[i];
            const tilt = i % 2 ? 1.4 : -1.4;
            return (
              <motion.div key={i} variants={rise} custom={3 + i} className="flex flex-col">
                <div className="relative border-l border-ink/25 pl-6">
                  <span className="absolute top-2 -left-[5px] h-[9px] w-[9px] rounded-full border border-ink bg-ochre" aria-hidden />
                  <p className={VERSE}>{T(`body-${i}`)}</p>
                </div>
                {img && <PairImage img={img} tilt={tilt} mx={mx} my={my} />}
                {q && (
                  <QuoteCard
                    T={T}
                    quoteId={`quote-${i}`}
                    citeId={q.cite ? `cite-${i}` : undefined}
                    citeStarted={started(`cite-${i}`)}
                    tone={i % 2 ? "bg-mist" : "bg-mint"}
                    tilt={tilt}
                    depth={i % 2 ? 26 : 16}
                    className="mt-6 sm:ml-6"
                    mx={mx}
                    my={my}
                  />
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}

function PairImage({ img, tilt, mx, my }: { img: Img; tilt: number; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * -12);
  const y = useTransform(my, (v) => v * -8);
  return (
    <motion.figure style={{ x, y, rotate: tilt }} className="relative mt-6 self-center sm:ml-6 sm:self-start">
      <div className="absolute inset-0 translate-x-3 translate-y-3 border border-ink bg-mint" aria-hidden />
      <div className="relative border border-ink bg-paper p-2">
        <img src={img.src} alt={img.alt} className="block h-auto max-h-[max(220px,calc(100vh-30rem))] w-auto max-w-full" draggable={false} />
      </div>
    </motion.figure>
  );
}

function QuoteCard({
  T,
  quoteId,
  citeId,
  citeStarted,
  tone,
  tilt,
  depth,
  className,
  mx,
  my,
}: {
  T: Render;
  quoteId: string;
  citeId?: string;
  citeStarted: boolean;
  tone: string;
  tilt: number;
  depth: number;
  className: string;
  mx: MotionValue<number>;
  my: MotionValue<number>;
}) {
  const x = useTransform(mx, (v) => v * -depth);
  const y = useTransform(my, (v) => v * -depth * 0.7);
  return (
    <motion.div style={{ x, y }} className={`relative ${className}`}>
      <motion.figure
        custom={tilt}
        variants={card}
        initial="hidden"
        animate="show"
        exit="exit"
        className={`relative border border-ink ${tone} px-6 pt-5 pb-5 shadow-[5px_5px_0_#1E1E1E]`}
      >
        <span className="block h-8 font-display text-[3.5rem] leading-[0.9] text-paper [text-shadow:1px_1px_0_#1E1E1E]" aria-hidden>
          “
        </span>
        <blockquote className="font-verse text-[1.15rem] leading-[1.65] whitespace-pre-line text-ink">{T(quoteId)}</blockquote>
        {citeId && (
          <figcaption className="mt-3 font-ui text-[0.9rem] font-medium text-slate">
            <span className={`transition-opacity duration-300 ${citeStarted ? "opacity-100" : "opacity-0"}`}>— </span>
            {T(citeId)}
          </figcaption>
        )}
      </motion.figure>
    </motion.div>
  );
}
