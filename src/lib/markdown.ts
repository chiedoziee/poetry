import { Lexer, type Token, type Tokens } from "marked";

export type Run = { text: string; b?: boolean; i?: boolean; code?: boolean };

export type BodyBlock = {
  kind: "stanza" | "subhead" | "quote" | "list";
  runs: Run[];
};

export type Quote = { runs: Run[]; cite?: Run[] };

/** Ordered content for the picture-less "flow" layout; `##` headings start new sections. */
export type FlowBlock =
  | { kind: "section" | "stanza" | "list"; runs: Run[] }
  | { kind: "quote"; runs: Run[]; cite?: Run[] };

export type Slide = {
  index: number;
  title: string;
  /** `pairs` puts each list item in its own column, with the image or quote card of the same position beneath it. */
  layout: "standard" | "flow" | "center" | "pairs";
  /** Drawn scene name from `<!-- scene: … -->`, e.g. "lake" or "none". */
  scene?: string;
  /** Markdown images in the slide, in order. */
  images: { src: string; alt: string }[];
  /** `<!-- cards: text | row -->` moves the quote cards from under the picture to under the text (stacked or side by side). */
  cards: "visual" | "text" | "row";
  kicker?: Run[];
  h1?: Run[];
  h2?: Run[];
  body: BodyBlock[];
  quotes: Quote[];
  flow: FlowBlock[];
};

const RULE = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const FENCE = /^\s{0,3}(```|~~~)/;

/** Split on horizontal rules, ignoring rules inside fenced code and a leading front-matter block. */
export function splitSlides(markdown: string): string[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const chunks: string[][] = [[]];
  let inFence = false;
  lines.forEach((line, n) => {
    if (FENCE.test(line)) inFence = !inFence;
    if (!inFence && RULE.test(line)) {
      if (n === 0) return;
      chunks.push([]);
      return;
    }
    chunks[chunks.length - 1].push(line);
  });
  return chunks.map((c) => c.join("\n").trim()).filter(Boolean);
}

function inline(tokens: Token[] | undefined, style: Omit<Run, "text"> = {}): Run[] {
  if (!tokens) return [];
  const out: Run[] = [];
  for (const t of tokens) {
    switch (t.type) {
      case "strong":
        out.push(...inline((t as Tokens.Strong).tokens, { ...style, b: true }));
        break;
      case "em":
        out.push(...inline((t as Tokens.Em).tokens, { ...style, i: true }));
        break;
      case "del":
      case "link":
        out.push(...inline((t as Tokens.Link).tokens, style));
        break;
      case "codespan":
        out.push({ ...style, code: true, text: decode((t as Tokens.Codespan).text) });
        break;
      case "br":
        out.push({ ...style, text: "\n" });
        break;
      case "image":
        break;
      case "text": {
        const tt = t as Tokens.Text;
        if (tt.tokens?.length) out.push(...inline(tt.tokens, style));
        else out.push({ ...style, text: decode(tt.text) });
        break;
      }
      default:
        if ("text" in t && typeof t.text === "string") out.push({ ...style, text: decode(t.text) });
    }
  }
  return merge(out);
}

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function merge(runs: Run[]): Run[] {
  const out: Run[] = [];
  for (const r of runs) {
    if (!r.text) continue;
    const last = out[out.length - 1];
    if (last && !!last.b === !!r.b && !!last.i === !!r.i && !!last.code === !!r.code) last.text += r.text;
    else out.push({ ...r });
  }
  return out;
}

function trimTrailingBreaks(runs: Run[]): Run[] {
  const out = runs.map((r) => ({ ...r }));
  while (out.length) {
    const last = out[out.length - 1];
    last.text = last.text.replace(/\n+$/, "");
    if (last.text) break;
    out.pop();
  }
  return out;
}

function joinRuns(groups: Run[][], sep: string): Run[] {
  const out: Run[] = [];
  groups.map(trimTrailingBreaks).filter((g) => g.length).forEach((g, n) => {
    if (n > 0) out.push({ text: sep });
    out.push(...g);
  });
  return merge(out);
}

/** Flatten any block token (paragraph, list, nested quote) into verse runs. */
function blockRuns(t: Token): Run[] {
  switch (t.type) {
    case "paragraph":
      return trimTrailingBreaks(inline((t as Tokens.Paragraph).tokens));
    case "heading":
      return inline((t as Tokens.Heading).tokens);
    case "list":
      return joinRuns(
        (t as Tokens.List).items.map((it) => [{ text: "· " }, ...joinRuns(it.tokens.map(blockRuns), " ")]),
        "\n",
      );
    case "blockquote":
      return joinRuns((t as Tokens.Blockquote).tokens.map(blockRuns), "\n\n");
    case "code":
      return [{ text: (t as Tokens.Code).text, code: true }];
    case "text": {
      const tt = t as Tokens.Text;
      return tt.tokens ? inline(tt.tokens) : [{ text: decode(tt.text) }];
    }
    default:
      return [];
  }
}

const CITE = /^\s*(?:—|–|--|-)\s+/;

function toQuote(t: Tokens.Blockquote): Quote {
  const runs = blockRuns(t);
  const flat = runs.map((r) => r.text).join("");
  const lastBreak = flat.lastIndexOf("\n");
  const tail = flat.slice(lastBreak + 1);
  if (lastBreak < 0 || !CITE.test(tail)) return { runs };
  // Split the run list at `lastBreak`, dropping the newline and the dash.
  const head: Run[] = [];
  const cite: Run[] = [];
  let pos = 0;
  for (const r of runs) {
    const end = pos + r.text.length;
    if (end <= lastBreak) head.push(r);
    else if (pos > lastBreak) cite.push(r);
    else {
      const cut = lastBreak - pos;
      if (cut > 0) head.push({ ...r, text: r.text.slice(0, cut) });
      cite.push({ ...r, text: r.text.slice(cut + 1) });
    }
    pos = end;
  }
  if (cite.length) cite[0] = { ...cite[0], text: cite[0].text.replace(CITE, "") };
  return { runs: merge(head).map((r, n, a) => (n === a.length - 1 ? { ...r, text: r.text.trimEnd() } : r)), cite: merge(cite) };
}

export const plain = (runs?: Run[]) => (runs ?? []).map((r) => r.text).join("");

const DIRECTIVE = /<!--\s*([\w-]+)\s*:\s*(.*?)\s*-->/g;

function findImages(tokens: Token[] | undefined, out: Tokens.Image[] = []): Tokens.Image[] {
  for (const t of tokens ?? []) {
    if (t.type === "image") out.push(t as Tokens.Image);
    else findImages((t as { tokens?: Token[] }).tokens, out);
  }
  return out;
}

export function parseSlide(src: string, index: number): Slide {
  const tokens = new Lexer({ gfm: true, breaks: true }).lex(src);
  const slide: Slide = { index, title: "", layout: "standard", images: [], cards: "visual", body: [], quotes: [], flow: [] };

  for (const m of src.matchAll(DIRECTIVE)) {
    const [, key, value] = m;
    if (key === "layout" && (value === "flow" || value === "center" || value === "pairs")) slide.layout = value;
    if (key === "scene") slide.scene = value;
    if (key === "cards" && (value === "text" || value === "row")) slide.cards = value;
  }
  const flow = slide.layout === "flow";
  const pairs = slide.layout === "pairs";

  for (const t of tokens) {
    if (t.type === "space" || t.type === "hr" || t.type === "html") continue;
    const imgs = t.type === "paragraph" ? findImages((t as Tokens.Paragraph).tokens) : [];
    if (imgs.length) {
      slide.images.push(...imgs.map((img) => ({ src: img.href, alt: img.text })));
      if (!plain(blockRuns(t)).trim()) continue;
    }
    if (t.type === "heading") {
      const h = t as Tokens.Heading;
      const runs = inline(h.tokens);
      if (flow && h.depth === 2) slide.flow.push({ kind: "section", runs });
      else if (h.depth === 1 && !slide.h1) slide.h1 = runs;
      else if (h.depth === 2 && !slide.h2) slide.h2 = runs;
      else if (h.depth >= 3 && !slide.kicker) slide.kicker = runs;
      else slide.body.push({ kind: "subhead", runs });
      continue;
    }
    if (t.type === "blockquote") {
      if (flow) slide.flow.push({ kind: "quote", ...toQuote(t as Tokens.Blockquote) });
      else if (pairs || slide.quotes.length < 2) slide.quotes.push(toQuote(t as Tokens.Blockquote));
      else slide.body.push({ kind: "quote", runs: blockRuns(t) });
      continue;
    }
    if (pairs && t.type === "list") {
      for (const it of (t as Tokens.List).items) slide.body.push({ kind: "list", runs: joinRuns(it.tokens.map(blockRuns), " ") });
      continue;
    }
    const runs = blockRuns(t);
    if (!runs.length) continue;
    const kind = t.type === "list" ? "list" : "stanza";
    if (flow) slide.flow.push({ kind, runs });
    else slide.body.push({ kind, runs });
  }

  slide.title =
    plain(slide.h1) ||
    plain(slide.h2) ||
    plain(slide.kicker) ||
    plain(slide.body[0]?.runs ?? slide.flow[0]?.runs).split("\n")[0] ||
    `Slide ${index + 1}`;
  return slide;
}

export function parseDeck(markdown: string): Slide[] {
  const slides = splitSlides(markdown).map(parseSlide);
  return slides.length ? slides : [parseSlide("# An empty page\n\nStart writing in the drawer — `⌘/Ctrl + E`.", 0)];
}
