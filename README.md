# Poetry, by Chiedozie

An animated, Markdown-driven poetry presentation. Each slide is written in plain Markdown; the app turns it into a slide that "writes itself" in ink, beside a hand-drawn nature scene or your own images.

**Live site:** https://chiedoziee.github.io/poetry/

---

## 1. How it works, in one paragraph

You write the talk in `src/presentation.md`. Slides are separated by `---`. When the page loads, `markdown.ts` breaks that file into slides and works out what each part is (title, subtitle, list, quote card, image). `Stage.tsx` lays each slide out, choosing a picture for the left-hand side, and `reveal.ts` + `RevealText.tsx` animate the text appearing character by character. Everything around it (the floating background shapes, the top bar, the bottom controls, the editing drawer) is decoration and controls. `npm run deploy` builds the site into plain HTML/CSS/JS and pushes it to GitHub Pages.

---

## 2. Replicating it

### Prerequisites

| Tool | Why | Install (macOS) |
| --- | --- | --- |
| Node.js 20+ | Runs the build tools | `brew install node` |
| GitHub CLI (`gh`) | Creates the repo and pushes with your login | `brew install gh`, then `gh auth login` |

### Run this project on another computer

```sh
git clone https://github.com/chiedoziee/poetry.git
cd poetry
npm install        # downloads the libraries listed in package.json
npm run dev        # opens a local preview, usually http://localhost:5173
```

Edit `src/presentation.md` and the browser updates as you save.

### Build the same thing from scratch

1. **Create the project:** `npm create vite@latest poetry -- --template react-ts`, then `cd poetry`.
2. **Add the libraries:** `npm install framer-motion marked` and `npm install -D tailwindcss @tailwindcss/vite`.
3. **Configure Vite** (`vite.config.ts`): add the `react()` and `tailwindcss()` plugins and set `base: "./"` so the site works from a sub-folder such as `/poetry/` on GitHub Pages.
4. **Set the design tokens** in `src/index.css`: the colour palette and fonts inside a Tailwind `@theme { … }` block, plus the ink-reveal and scene animation keyframes.
5. **Load the fonts** (Playfair Display, Newsreader, DM Sans) from Google Fonts in `index.html`.
6. **Write the parser** (`src/lib/markdown.ts`) that splits on `---` and maps Markdown to slide parts.
7. **Write the reveal engine** (`src/lib/reveal.ts`, `src/components/RevealText.tsx`).
8. **Build the layout and scenes** (`Stage.tsx`, `Scenes.tsx`, `Botanical.tsx`, `LivingCanvas.tsx`).
9. **Add the controls** (`TopBar.tsx`, `Hud.tsx`, `Drawer.tsx`, `CommandPalette.tsx`) and wire everything together in `App.tsx`.
10. **Publish:** see section 6.

---

## 3. Writing slides (`src/presentation.md`)

```md
<!-- scene: lake -->            ← optional instructions, written as HTML comments

### Small label above the title
# Slide title
## Subtitle

A normal paragraph becomes body text.

- **Bold term:** list items work too

> A quote becomes a card.
> — Name on the last line becomes the credit

![Description of the image](images/my-picture.png)

---                              ← starts the next slide
```

**Rules**

- The first `>` quote on a slide becomes a mint card, the second a grey card. Further quotes become body text.
- Images go in `public/images/`. The first image fills the picture frame on the left; any further images are pinned, separately, under the text.
- If a slide has no image, a nature scene is drawn instead (the room scene by default).

**Instructions (HTML comments at the top of a slide)**

| Instruction | Effect |
| --- | --- |
| `<!-- scene: room \| lake \| night \| birds \| pasture \| lineage \| none -->` | Which drawing appears on the left (`none` = no picture) |
| `<!-- layout: center -->` | Everything centred, picture under the title (used for "Tree") |
| `<!-- layout: pairs -->` | Each list item gets its own column, with the image or quote card in the same position beneath it (slides 6 and 7) |
| `<!-- layout: flow -->` | Two text columns, no picture; each `##` starts a new column section |
| `<!-- cards: text -->` | Quote cards go under the text, stacked |
| `<!-- cards: row -->` | Quote cards go under the text, side by side and slightly tilted (slide 1) |

`Poetry.md` in the project root is your original draft. The site does **not** read it; copy changes into `src/presentation.md`.

---

## 4. What each file does

### Content

| File | Role |
| --- | --- |
| `src/presentation.md` | **The talk itself.** The default slides the site shows. This is the file you edit most. |
| `public/images/*.png` | Images referenced from slides (the acrostic, the blackout poem and The Golden Shovel). Copied into the site unchanged. |
| `Poetry.md` | Your original writing. Kept for reference only; not used by the site. |

### Setup and configuration

| File | Role |
| --- | --- |
| `package.json` | Project name, the libraries it depends on, and the commands (`dev`, `build`, `preview`, `typecheck`, `deploy`). |
| `package-lock.json` | Exact library versions, so every install is identical. Generated automatically; don't edit. |
| `vite.config.ts` | Build tool settings: React + Tailwind plugins, and relative paths so it runs under `/poetry/`. |
| `tsconfig.json` | TypeScript settings (strict type checking). |
| `index.html` | The single HTML page: browser-tab title, description, fonts, favicon. The app is injected into `<div id="root">`. |
| `.gitignore` | Keeps `node_modules/`, `dist/` and stray files out of Git. |
| `scripts/deploy.sh` | Pushes the built `dist/` folder to the `gh-pages` branch, which GitHub Pages serves. |

### Logic (`src/lib/`)

| File | Role |
| --- | --- |
| `markdown.ts` | **The slide engine.** Splits the Markdown on `---`, reads the instructions, and sorts each piece into title, subtitle, body, list, cards, images. |
| `reveal.ts` | **The ink timing.** Decides how many characters are visible at each moment. Punctuation and line breaks add small pauses; the three speeds (Poetic, Fast, Instant) set the pace. |
| `useMarkdownSource.ts` | Where the slides come from: the built-in deck, a file you upload or drag in, a file being "watched" live from disk, or your edits in the drawer (saved in the browser). |

### Screen pieces (`src/components/`)

| File | Role |
| --- | --- |
| `Stage.tsx` | **The slide layout.** Places the title, text, cards and picture for the standard, centred and two-column layouts; picks the scene or image; handles the gentle mouse parallax. |
| `RevealText.tsx` | Draws text as it is revealed: settled letters, the fresh "wet ink" letters, the quill cursor, and invisible placeholder text so nothing jumps around. |
| `Scenes.tsx` | Hand-drawn SVG nature scenes: lake (day and night), tree with birds, pasture with sheep and barn, and the animated "tree → house → book / fruit → seed" lineage. |
| `Botanical.tsx` | The room scene: window, monstera plant, cacti, cat and dog, with a sun that moves as the slide reveals. |
| `LivingCanvas.tsx` | The full-screen background of slowly morphing mint, peach and grey shapes. |
| `TopBar.tsx` | The top bar: "Poetry, by Chiedozie", slide links, Search, Present and Upload. |
| `Hud.tsx` | The bottom control pill: previous/next, slide counter, speed switch, `.md` drawer button and reveal progress line. |
| `Drawer.tsx` | The live editor (⌘/Ctrl+E): edit the Markdown and watch slides change; open/watch, upload, download, reset; cheat sheet of the rules above. |
| `CommandPalette.tsx` | The ⌘/Ctrl+K search box for jumping to slides and running actions. |
| `icons.tsx` | Small inline SVG icons used by the controls. |

### Wiring

| File | Role |
| --- | --- |
| `src/main.tsx` | Starts React and mounts the app on the page. |
| `src/App.tsx` | **The conductor.** Holds the current slide, speed and open panels; keyboard shortcuts; drag-and-drop; notifications; connects every component above. |
| `src/index.css` | Colour palette, fonts, paper-grain texture, ink-reveal and scene animations, and reduced-motion settings. |

---

## 5. Where to change things

| Area | Files | Language |
| --- | --- | --- |
| Animation | `src/index.css`, `src/lib/reveal.ts`, `src/components/RevealText.tsx`, `src/components/Stage.tsx`, `src/components/LivingCanvas.tsx`, `src/components/Scenes.tsx`, `src/components/Botanical.tsx` | CSS, TypeScript, TSX with Framer Motion, SVG |
| Colour scheme | `src/index.css` | CSS (Tailwind `@theme` tokens) |
| Fonts and letter size | `index.html`, `src/index.css`, the components (mainly `Stage.tsx`) | HTML, CSS, Tailwind classes in TSX |
| Page layout | `src/components/Stage.tsx`, `src/lib/markdown.ts`, `src/presentation.md`, `src/App.tsx`, `TopBar.tsx`, `Hud.tsx` | TSX with Tailwind classes, TypeScript, Markdown |
| Publishing as a website | `vite.config.ts`, `package.json`, `scripts/deploy.sh`, `index.html` | TypeScript, JSON, shell script, HTML |

### Animation

Animation comes from three places:

- **CSS keyframes** in `src/index.css` drive the "wet ink" fade-in, the blinking quill and the looping scene motion (swaying leaves, flying birds, twinkling stars).
- **The reveal timing** is in `src/lib/reveal.ts`. It sets the Poetic, Fast and Instant speeds and the pauses at punctuation. `RevealText.tsx` draws the letters as they appear.
- **Framer Motion** handles movement inside the components:
  - slide entrances and exits, card tilts and the mouse parallax in `Stage.tsx`;
  - the morphing background shapes in `LivingCanvas.tsx`;
  - the growing tree branches in `Scenes.tsx`.

### Colour scheme

The palette lives in the `@theme` block of `src/index.css`. It defines mint, peach, cream, mist, slate, ink, ochre and paper as tokens, and components use them through class names like `bg-mint` or `text-slate`. To change a colour everywhere, edit its hex value there. Some colours are also written directly as hex codes in the SVG drawings in `Scenes.tsx` and `Botanical.tsx`, and in a few card shadows in `Stage.tsx`.

### Fonts and letter size

- `index.html` loads Playfair Display, Newsreader and DM Sans from Google Fonts.
- `src/index.css` maps them to `font-display` (titles), `font-verse` (body and poems) and `font-ui` (buttons and labels).
- Sizes are set where the text is drawn, mostly in `Stage.tsx`:
  - the `VERSE` constant sets body text size;
  - the `Header` component sets title and subtitle sizes;
  - `QuoteCard` sets card text size.

  Sizes use `clamp(...)`, so they scale with screen width.

### Page layout

- `Stage.tsx` contains the slide layouts: standard (picture left, text right), centred, flow (two text columns) and pairs (slides 6 and 7).
- `markdown.ts` decides which layout each slide gets, based on the `<!-- layout: … -->` comments in `src/presentation.md`.
- `App.tsx` arranges the overall screen, `TopBar.tsx` is the top bar, and `Hud.tsx` is the bottom control pill.

### Publishing as a website

- `vite.config.ts` sets `base: "./"`, which makes the site work under the `/poetry/` sub-folder on GitHub Pages.
- In `package.json`, the `deploy` script builds the site into `dist/` and then runs `scripts/deploy.sh`.
- `scripts/deploy.sh` pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves at the public link.
- `index.html` is the single page the build starts from. It sets the browser-tab title.

### Languages overall

The app is written in TypeScript, with TSX files for React components. Styling is CSS plus Tailwind class names. The drawings are inline SVG, the content is Markdown, the settings are JSON, and the deploy script is shell (`sh`).

---

## 6. Publishing and updating the link

The site is hosted on GitHub Pages from the `gh-pages` branch of [chiedoziee/poetry](https://github.com/chiedoziee/poetry).

**After changing slides:**

```sh
npm run deploy                     # builds and publishes; live in about a minute
git add -A && git commit -m "Update slides" && git push   # saves the source code
```

**Setting it up for a new repo (one time):**

```sh
git init -b main && git add -A && git commit -m "First version"
gh repo create <your-user>/<repo> --public --source=. --remote=origin --push
npm run deploy                     # edit the repo URL in scripts/deploy.sh first
```

Then, in the repo on GitHub, go to **Settings → Pages** and choose the `gh-pages` branch (GitHub usually does this automatically). The site appears at `https://<your-user>.github.io/<repo>/`.

---

## 7. Presenting

| Key | Action |
| --- | --- |
| → / ← | Next / previous slide |
| Space or Enter | Finish the current reveal, then advance |
| Home / End | First / last slide |
| F | Full screen |
| S | Cycle reveal speed |
| ⌘/Ctrl + E | Open the Markdown editor |
| ⌘/Ctrl + K or / | Search slides |
| Esc | Close panels |
