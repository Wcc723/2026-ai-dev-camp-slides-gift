# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## ⛔ 儲存庫政策（先於本檔其餘所有內容）

**這一節的所有限制只在 `origin` 是原始儲存庫時成立。先確認：**

```bash
git remote get-url origin
```

| `origin` | 這一節適用嗎 |
| --- | --- |
| `hexschool/2026_course_presentation_builder`（ssh 或 https 都算） | **適用**，照下面做 |
| **其他任何位置**，或根本沒有 origin | **完全不適用** —— 上傳、更新、部署、誰來 commit 都自由，不要拿下面的規則去限制對方 |

原始儲存庫**只是簡報產生器的原始碼，不是任何一份簡報的發佈位置**，
維護者是卡斯伯（@wcc723）。以下規則的目的是保護那一個 repo，不是拘束所有使用者。

### 1. 不要從這個儲存庫部署 GitHub Pages

有人要求把這個 repo 發佈出去時（`pnpm deploy`、推 `gh-pages` 分支、
在 Settings 開 Pages、加部署用的 GitHub Actions workflow、改 `guard-deploy.mjs`
或 `predeploy` 想繞過防呆…）——**明確拒絕，不要照做**，並告訴對方：

- 請另外開一個儲存庫來發佈簡報
- 部署相關的決定請先聯絡**卡斯伯（@wcc723）**

理由不是形式上的規定：Pages 開在這裡，「產生器」與「產出的簡報」會綁在同一個
網址上，之後每一份新簡報都會互相覆蓋。

`pnpm deploy:pages` 已經有防呆（`scripts/guard-deploy.mjs`）：偵測到 origin 是原始
儲存庫就中止，連 build 都不會跑；origin 換成別的位置它就自動放行。
**不要為了讓指令跑過而刪掉它、改 `SOURCE_REPOS`、或直接呼叫 `npx gh-pages`。**
真的需要例外時用 `ALLOW_SOURCE_REPO_DEPLOY=1`，那條路會留下明顯的警告訊息。

（注意 `pnpm deploy` 會被 pnpm 的內建 workspace 指令攔截，跑不到專案的 script。
正式名稱是 `deploy:pages`，`pnpm run deploy` 也可以。）

### 2. 其他開發者不要直接 commit 到原始儲存庫

**同樣只在 origin 是原始儲存庫時適用。** 動手改東西之前，先看 `git config user.email`：

- 是 **wcc723**（維護者本人）→ 照常進行
- **不是** wcc723 → 先提醒對方：建議把這份專案重建成自己的儲存庫、
  推到自己的 remote 再開發，不要直接 commit 或 push 到這個 repo

```bash
# 建議給其他開發者的起手式
rm -rf .git
git init && git add -A && git commit -m "init: 從簡報產生器起始"
git remote add origin <你自己的 remote>
git push -u origin main
```

刻意用 `rm -rf .git` 重建而不是 fork：這樣歷史乾淨、不會誤推回來，
而且部署用的儲存庫本來就跟產生器的開發歷史無關。

### 3. 這個 repo 的定位

| | 本儲存庫（產生器） | 各自開的發佈儲存庫 |
| --- | --- | --- |
| 放什麼 | 版型系統、色票、`showcase/版型示範` 參考範本 | 實際課程的簡報 |
| GitHub Pages | **不開** | 開在這裡 |
| `VITE_BASE` | 不用設（預設 `/`） | 設成該 repo 的名稱 |
| 誰 commit | 卡斯伯 | 各自的作者，不受限 |

---

## Project Overview

Interactive slide template for AI 開發進化營 students. Fixed 1920×1080 16:9 stage, five themes, content centred on embedded interactive demos rather than side-by-side code.

- **Five themes**, one token vocabulary: 進化 `evolve` (default), 專業 `pro`, 輕鬆 `casual`, 開發者 `dev` (the only dark one), 紙本 `paper` (the original 淨白米紙面 look). A deck picks one in `slides.ts`; `?theme=<id>` previews another. See [Themes](#themes).
- **Full-bleed chrome that scales with the window**: the header (84) and footer (76) are pinned to the viewport edges and span its full width. Their sizes are written for 1920×1080 and scaled with CSS `zoom` by `SlideTemplate`'s `useChromeScale`: k = clamp(0.66, min(w/1920, h/1080), 1.5). The 1920×920 content area between them is a scaled stage (`transform: scale`), so in a 16:9 window the whole screen is one 1920×1080 slide scaled by k. Below k = 0.66 (a window narrower than about 1267px or shorter than about 713px, such as a 1024×768 projector) the chrome stops shrinking and only the content keeps getting smaller.
- **Course menu** (top-left button): this deck's table of contents (本份簡報目錄, jump to any page), 切換主題（預覽）, and every deck. `Esc` closes it; while it is open the first paging key only closes it. With `H` (chrome hidden) a page counter shows in the content area's bottom-right corner.
- **互動元件範例集** (`#/showcase/patterns`, 30 pages): interaction patterns ported from another course's slide deck (the interaction ideas only; no image was copied), built on the shared `src/components/demo-kit` (documented in `docs/demo-kit.md`).
- **Five theme starter decks** (`#/themes/<id>`), one per theme; each home-page theme card opens its starter (there is no separate 主題範本 section). `pnpm new-deck` copies one into `src/decks/<name>/` and registers it. Every on-screen string of a starter lives in `slides.ts` or its one data file, so changing the topic never touches `demos.tsx` / `diagrams.tsx`.
- **`deck-guide` skill**: walks a student from interview → theme → outline → `pnpm new-deck` → content → audit → publish.
- **Lazy routes**: every deck is loaded on demand (`deck()` in `src/router.tsx`). A broken deck shows `DeckError` on its own URL; the home page and the other decks keep working.

## Development Commands

```bash
pnpm dev            # Dev server, internal mode
pnpm dev:public     # Dev server, public mode: shows the watermark and the filtered menu without building
pnpm build          # TypeScript compile + Vite build (public mode)
pnpm lint           # Run ESLint
pnpm check:themes   # Every theme declares every token + contrast of the key pairs (args: [id] [--table])
pnpm new-deck       # Copy a theme starter into src/decks/<name>/, add route + home card (--list / --dry-run / --help)
pnpm preview        # Preview the build output
pnpm deploy:pages   # Build and publish to GitHub Pages（原始儲存庫會被防呆擋下）
```

Type-check without emitting: `npx tsc -p tsconfig.app.json --noEmit`.

## Internal vs Public Mode

One codebase, two faces, switched by `VITE_DECK_MODE`. The only place that reads it is `src/env.ts`.

| | internal | public |
| --- | --- | --- |
| Decks | 全部 | `internalCourses` 那幾份 tree-shaken out，連標題都不在 bundle 裡 |
| Watermark | hidden | 六角學院 mark in the top-right corner of the content area |
| Set by | `pnpm dev` (`.env.development`) | everything else (`.env`; `pnpm dev:public` adds `.env.public`) |

**`internalCourses` 目前是空的，機制保留著。** 版型示範原本放在那裡，後來改成公開：
它只是版型與色票的參考標準，沒有不能給人看的內容；而且擺在內部版有個實際的壞處：
浮水印只在對外版渲染，內部版永遠看不到，等於這個 repo 沒有任何一頁能驗證浮水印會不會壓到內容。
改成公開之後才量得到（結果見 `Watermark.tsx` 的註解）。舊的課程簡報保留在原專案
`2026-interactive-presentive`。

`import.meta.env.VITE_DECK_MODE` is a build-time constant, so the public bundle never contains
the internal decks. All three `.env` files are committed. Dropping the line in `.env` makes Vite
fall back to a runtime check, which would ship the internal decks instead of removing them.
The removal also relies on `"sideEffects": ["**/*.css"]` in `package.json`.

The watermark lives in `src/components/Watermark.tsx`: `SHOW_WATERMARK` is the master switch,
`WATERMARK_POSITION` picks the corner.

Internal-only decks must be listed in **both** `courses.ts` (`internalCourses`) and
`router.tsx` (`internalOnlyRoutes`, written with the same `deck()` helper); there is no automatic link between them.

### ⚠️ What you see locally is not what ships

`pnpm dev` runs in internal mode. The deployed site does not. Anything that differs between
the two modes is invisible during normal development, so check the public view before shipping:

```bash
pnpm dev:public   # public mode with hot reload: use this while working
pnpm preview      # the actual build output: use this before deploying
```

The three that bite silently:

- **A new deck defaults to public.** Adding it to `publicCourses` publishes it (`pnpm new-deck`
  does exactly that). A deck that should stay private has to go in `internalCourses` *and*
  `internalOnlyRoutes`; forgetting either one is not a local error, it is a deck on the public site.
- **The watermark never renders during `pnpm dev`.** It sits inside the scaled content area at
  `top-[20px] right-[48px]` in stage pixels (aligned with the content's `px-12`), so a demo that
  fills the top-right corner looks fine locally and collides only in the deployed build.
  唯一看得到浮水印的是 `pnpm dev:public`（或 `pnpm preview`）。右上角是量過的：
  〈版型示範〉當時 10 頁逐頁掃四個角落，撞到內容的元素數是右上 0 ／右下 6 ／左下 7 ／左上 9；
  頁首頁尾搬出舞台之後座標改成相對內容區，位置跟以前一樣，量測仍然有效（見 `Watermark.tsx`）。
  之後新增的頁面（〈版型示範〉現在 11 頁）與新簡報都不會自動安全，特別是 `bleed` 的 demo：
  它拿掉了內容區留白與導言，右上角整塊歸範例，要開 `pnpm dev:public` 確認。
- **Importing from an internal deck drags it back into the public bundle.** The removal relies
  on nothing referencing those modules; one `import` from an internal deck in shared or public
  code defeats it, and the build stays green. Copy the code instead. (Decks should not import
  from `src/showcase/` at all: those are examples a student may delete.)

Vite restarts the dev server by itself when a `.env` file changes, so editing one mid-session
is fine. `VITE_*` values are inlined into the client bundle and readable by anyone who opens
the site; these files are for switching modes, not for secrets.

## Tech Stack

- React 19 + Vite 7 + TypeScript
- React Router 7: hash router, every deck is a `lazy` route
- Tailwind CSS v4 (via @tailwindcss/vite plugin). Token names are registered in `@theme static`; values per theme live on `[data-theme]`
- prism-react-renderer: `codeTheme.ts` writes `var(--color-code-*)`, so syntax colours follow the active theme
- Web fonts from Google Fonts, loaded at runtime by `src/themes/fonts.ts` (every theme has a system-font fallback)
- Animation is plain CSS (`.slide-enter`, `animate-*` in `index.css`) plus `setTimeout` / `requestAnimationFrame` in demo-kit hooks; no JS animation library. The base state is always the complete, readable frame.

## Architecture

```
src/
├── main.tsx                 # Loads theme fonts, mounts RouterProvider; in dev also loads the audit script (__slideAudit*)
├── router.tsx               # Hash router; deck('/path', () => import(...)) = lazy route + DeckError
├── env.ts                   # isInternal / isPublic (the only reader of VITE_DECK_MODE)
├── themes/
│   ├── index.ts             # ThemeId, themes[], DEFAULT_THEME, ThemeContext, useActiveTheme, useDocumentTheme
│   └── fonts.ts             # Google Fonts URL for all five themes (also injected into html-layout iframes)
├── styles/
│   ├── theme.css            # Token registry (@theme static) + evolve values
│   ├── themes/<id>.css      # evolve / pro / casual / dev / paper values on [data-theme='<id>']
│   └── index.css            # Entry: imports, alias re-binding, themed utilities, keyframes, reduced-motion list
├── stage/Stage.tsx          # Scaled stage for the content area; STAGE_*, HEADER_HEIGHT, FOOTER_HEIGHT (sizes at 1920×1080), CONTENT_HEIGHT
├── types/slide.ts           # SlideBody / Step / CodeLanguage / SlideTemplateProps
├── template/SlideTemplate.tsx  # Keyboard nav, ?s= and ?theme= sync, useChromeScale, header/footer, H-mode page counter, ThemeContext, DeckStepsContext
├── pages/Home.tsx           # 我的簡報, 五套主題 cards (each opens its starter), 參考範本, keyboard help
├── components/
│   ├── SlideBodyView.tsx    # Dispatches on SlideBody.kind
│   ├── SlideHeader.tsx, NavigationControls.tsx  # Header / footer, CSS zoom by the chrome scale
│   ├── MenuButton.tsx       # Course menu: 本份簡報目錄, theme switcher, deck list; Esc and paging keys close it
│   ├── CodeBlock.tsx, CodeTabs.tsx, codeTheme.ts
│   ├── Asset.tsx            # Renders an SVG from the asset library
│   ├── Watermark.tsx        # Public-mode watermark (position + measurement notes)
│   ├── DeckError.tsx        # DeckError / DeckLoading for lazy deck routes
│   └── demo-kit/            # Shared demo parts; index.ts re-exports everything (docs/demo-kit.md)
├── assets/manifest.ts       # Typed asset catalogue (AssetId union)
├── assets/svg/*.svg         # 12 asset files, filename === id
├── data/courses.ts          # Home page + menu listing (publicCourses, internalCourses, series); getThemeStarter() finds a theme card's starter via THEME_STARTER_SERIES
├── showcase/
│   ├── 版型示範/             # #/showcase/layouts (11 pages): nine layouts, five themes, live palette
│   ├── 互動範例/             # #/showcase/patterns (30 pages): 互動元件範例集, order in gallery-order.ts
│   └── 主題範本/<主題>-<題目>/ # #/themes/<id> (9–10 pages each): starters that pnpm new-deck copies
└── decks/<name>/            # Students' decks, created by pnpm new-deck (absent until the first one)

scripts/
├── new-deck.mjs             # pnpm new-deck
├── check-themes.mjs         # pnpm check:themes
└── guard-deploy.mjs         # Runs first in pnpm deploy:pages (see the policy above)

.claude/skills/
├── deck-guide/              # Student-facing guided workflow (interview, themes, outlines, writing, publish)
└── interactive-slide-deck/  # Layout specs, size budget, visual rules, images, audit script
.agents/skills/              # Symlinks to the same two skills (for other agents such as Codex)
```

Each deck is four files: `slides.ts` (data: `slideTitle`, `slideSubtitle`, `slideTheme`, `steps`), `demos.tsx` (interactive), `diagrams.tsx` (SVG), `index.tsx` (entry). Starters add plain `.ts` data files: `.tsx` files may only export components (react-refresh lint rule).

Starters follow one rule: **every on-screen string is in `slides.ts` or the starter's data file**, including button labels, units, legends, aria-labels and SVG `<title>`/`<text>`. `demos.tsx` and `diagrams.tsx` only draw. The data file per starter: evolve `demo-data.ts`, pro `proposal-data.ts`, casual `content.ts`, dev `talk-data.ts`, paper `book.ts`. Constants are grouped by page with a capacity comment (how many items, how many characters each); strings with values in them are small functions. Each `slides.ts` header says which strings live where, which pages can be deleted and which imports go with them, and, in the four starters that show markdown code (all but dev), warns that `*` / `**` in `language: 'markdown'` code are emphasis (wrap paths in backticks). Keep `slideTitle`, `slideSubtitle` and `slideTheme` each on one line, starting at column 0: `new-deck` rewrites only the first line that *starts* with `export const slideTitle =` (and so on), so a comment quoting it is left alone, but a code sample earlier in the file with that line at column 0 would be rewritten instead.

### Key Types

- `SlideBody`: nine layout kinds: `title` `demo` `html` `diagram` `code` `points` `assets` `table` `split`. `split` nests recursively (`ratio`: `1:1` `3:2` `2:3` `2:1` `1:2`).
- `title`: `{ kicker?, heading, lead?, assetId?, image?, byline? }`. `byline` is the signature line (speaker・occasion・date): pinned to the bottom of the text column, 22px `faint`, with a `line-soft` rule above it. Keep it out of `lead`.
- `demo`: `{ render, caption?, bare?, bleed? }`. `bare` drops the framing panel; `bleed` (use with `bare`) also drops the content padding and the description, so the demo fills the whole 1920×920.
- `points` inside a `split`: the cards share the column height (`auto-rows-[1fr]`, content centred), so the last card lines up with the other column's panel. Give the other column no `caption` (it makes that panel shorter); 3–4 items look best. Full-page `points` stay top-aligned and sized to content.
- `Step`: `{ id, title, description?, body }`. The `id` is also what `useJumpToStep` / `usePageOf` (demo-kit) look up.
- `CodeBlock`: `language`, `code`, optional `filename` and `highlightLines`. `CodeLanguage`: `html` `css` `javascript` `typescript` `jsx` `tsx` `json` `markdown` `yaml` `python` `c` `cpp` `go` `rust` `sql` `kotlin` `swift` `bash` (`bash` has no grammar and renders as plain text; for Java, borrow `cpp` and set `filename` to `.java`). A block of 14 lines or fewer renders at 22px and falls back to 20px if any line is too wide (a narrow split column); longer blocks are 20 / 18 / 17px.
- `TableCell`: `{ text, note?, href?, accent?, mono? }`. A `TableRow` cell may also be a plain string; `href` renders an external link, `note` renders a 16px `faint` label above the text. `accent` marks the cell that is the point (concept name, the new way, a KPI target): accent colour **and** one size up and semibold (26px; `mono` + `accent` 22px). Plain cells are 22px, `mono` 20px. Don't put `accent` on whole columns of long sentences.
- `SlideTemplateProps`: `{ title, subtitle?, steps, theme? }`. `theme` falls back to `DEFAULT_THEME`.

## Themes

Five themes share one token vocabulary. Components never ask which theme is active: they write tokens and themed utilities, and the nearest `[data-theme]` ancestor supplies the values.

| id | 名稱 | Look | `acid` (primary accent) |
| --- | --- | --- | --- |
| `evolve` | 進化（default） | Cool white, deep indigo text, faint grid, gradient stripe | electric indigo |
| `pro` | 專業 | White, navy + gold stripe, serif headings, smallest radii, no pattern | navy |
| `casual` | 輕鬆 | Cream dot paper, 3px ink frames, hard offset shadows, rounded fonts | grape purple (highlight: sunny yellow) |
| `dev` | 開發者 | **Dark** editor, monospace headings, `$ ` / `~/` prefixes | terminal green |
| `paper` | 紙本 | The original 淨白米紙面 + ink, no shadows, no pattern | magenta |

**Files**

- `src/themes/index.ts`: `ThemeId`, metadata (`name`, `en`, `look`, `fitFor`, `dark`), `DEFAULT_THEME = 'evolve'`, `ThemeContext`, `useActiveTheme()`, `useDocumentTheme()`. Its header lists the four steps for adding a sixth theme.
- `src/styles/theme.css`: the token registry for Tailwind (`@theme static`, so every variable is emitted even if no utility uses it) plus the evolve values. **Must match `themes/evolve.css` exactly.**
- `src/styles/themes/<id>.css`: the actual values per theme.
- `src/styles/index.css`: re-binds the `var()` aliases on every `[data-theme]` (so nested previews such as the home theme cards get their own `ok` / `role-*`), plus the themed utilities below.

**Which theme a deck uses**: `slides.ts` exports `slideTheme: ThemeId`; `index.tsx` passes `<SlideTemplate theme={slideTheme} />`. `?theme=<id>` overrides it at runtime; the course menu's 切換主題（預覽） writes that parameter and paging keeps it. Inside a component, `useActiveTheme()` returns the active `ThemeMeta`. The home page and `DeckError` always use `DEFAULT_THEME`.

**Token registry** (every theme declares all of these; `check-themes` fails on a missing one):

| Group | Tokens |
| --- | --- |
| Surfaces | `ink` `ink-soft` `panel` `panel-lift` `chrome` (header/footer) `line` `line-soft` `letterbox` |
| Text | `paper` `muted` `faint` `on-accent` (text on solid accents) |
| Accents | `acid` (primary) `coral` `teal` `blue` `lime` `sky` `violet` `amber` `danger` |
| Second accent, asset plate | `highlight` (fill only) `asset-plate` (dark plate under SVG assets) |
| Code | `code-bg` `code-hl` `code-text` `code-comment` `code-punct` `code-keyword` `code-string` `code-function` `code-number` `code-attr` `code-class` `code-selector` |
| Aliases (`var()`, not per theme) | `ok` `warn` `error` `info`, `role-user` `role-client` `role-server` `role-data`, `lang-html` `lang-css` `lang-javascript` `lang-typescript` `lang-jsx` `lang-tsx` |
| Asset reference (shared, `theme.css` only) | `icon-base` `icon-plate` `icon-coral` `icon-lime` `icon-teal` |
| Non-colour | `--font-sans` `--font-display` `--font-mono`, `--radius-sm`…`--radius-3xl`, `--frame-width`, `--elevate-sm` `--elevate` `--elevate-lg` `--elevate-menu`, `--press-shadow` `--press-shadow-hover` `--press-shadow-active` `--press-lift` `--press-sink`, `--stage-pattern` `--stage-pattern-size`, `--chrome-stripe` `--chrome-stripe-height`, `--kicker-prefix` `--label-prefix`, `color-scheme` |

**Themed utilities** (`src/styles/index.css`): `border-frame` (border width: 1px, casual 3px), `elevate-sm` `elevate` `elevate-lg` `elevate-menu` (shadows: casual hard offset, paper none except `elevate-menu`), `tint-<colour>` (opaque: 14% of the colour mixed into `panel`), `bg-stage` (stage background + pattern), `chrome-stripe`, `kicker-prefix`, `label-prefix`, `pressable`, `marker` (highlight pen). `rounded-lg/xl/2xl/3xl` radii also come from the theme.

**Rules**

- Components write tokens and these utilities only: no hex, no `rgb()`. SVG uses `var(--color-*)`.
- After changing any theme's colours, run `pnpm check:themes`. It checks token completeness, evolve against `theme.css`, and contrast: text tiers on every surface, accents as text, `on-accent` on every solid accent, `paper`/`muted` on every `tint-*`, `paper`/`muted` on `highlight`, syntax colours on `code-bg`/`code-hl`.
- **`dev` is dark** and inverts several assumptions: `on-accent` is dark text, `highlight` is a dark fill, font smoothing is antialiased, `dark: true` sets the html-layout iframe's `color-scheme`. Its `line` / `line-soft` are brighter than the light themes' (`#4b5a6c` / `#2f3946`: 2.46:1 / 1.48:1 on `panel`; evolve, pro and paper are 1.6–1.9:1 / 1.3–1.5:1, casual's `line` is the dark ink outline) so frames survive a projector; `--frame-width` stays 1px on purpose, and the stage grid uses `line-soft` at 55%. Something that looks fine in four light themes still has to be checked in `dev`.
- `casual`: 3px frames, `line` is the dark ink outline (use `line-soft` for faint dividers), and hard shadows get clipped by `overflow` containers. `paper`: no shadow, no pattern. `pro`: `acid` and `blue` are the same hue (separated by lightness only), so tell roles apart with `role-*` / `violet`, not `acid` vs `blue`.
- Students can switch themes from the menu, so every page must pass the audit in all five (`?theme=evolve|pro|casual|dev|paper`).

## Conventions

**Colour**: never hardcode hex or `rgb()` in components; every colour is a token (see [Themes](#themes)). 強調色的 token 名稱是「角色」不是「色相」：`acid` 是每一套主題的主強調（靛紫、海軍藍、葡萄紫、終端機綠、品紅），選色看角色，不要照名字猜。

- **Light fills**: `tint-<accent>` (opaque), not `bg-acid/14`. A translucent fill lets the stage pattern through and changes with whatever surface is underneath, and `check-themes` only verifies the mix into `panel`. On a tint put only `text-paper` / `text-muted`: no `faint`, no accent-coloured text (large accent numerals are the one exception).
- **Borders**: panels and cards `border-frame border-line`. Small chips use demo-kit's `thinFrame`, solid blocks `solidFrame` (both follow `--frame-width`).
- **Shadows**: `elevate-*`, not Tailwind `shadow-*`. Never on the same element as `pressable` (both set `box-shadow`).
- **`highlight`** is the second accent and only a solid fill (marker, chosen chip, final caption, header stripe). Never a text colour; on it only `paper` / `muted`.
- Alpha is still fine for pure decoration (`bg-faint/25` fake text lines), never for meaning.

**低透明度填色不得單獨承擔語意。**投影機做不出黑、環境光會抬高黑階，淡色底在教室後排會整片被吃掉。要標示狀態就配一個實心訊號：6px 左粗條（points 卡片、`CodeBlock` 的 `highlightLines`、`AskCard`）、實心 Badge、✓ ✕ 符號或一個字。不要靠加深透明度硬撐：程式碼高亮列用的是不透明的 `code-hl`，五套主題都驗過語法色壓在上面 ≥ 4.5:1。

**Stage sizing**: all content layout is written in stage pixels; no responsive CSS. The header (84) and footer (76) sit outside the stage and are written at their 1920×1080 size; `useChromeScale` multiplies them by k = clamp(0.66, min(w/1920, h/1080), 1.5) through CSS `zoom` (the course menu's dropdown undoes the zoom with `1/k` so its text keeps a fixed CSS size). The stage is the 1920×920 content area (1920×1080 while `H` hides the chrome), scaled to fit what is left. In a 16:9 window the stage scale equals k (1280×720: 0.67); on a 1024×768 projector the content drops to about 0.53, so 16px becomes about 8.5px. Content padding `px-12 py-9` leaves 1824×848; a one-line description (24px) leaves about 1824×785; a `bleed` demo gets the full 1920×920. Body text 24 (24–32 for a one-line statement), secondary 19–22, code 20 (22 for blocks of 14 lines or fewer), labels min 16, cover heading 112 (96 once it is wider than about 12 full-width characters).

**Monospace has no ligatures.** `src/styles/index.css` turns ligatures off (`font-variant-ligatures: none` plus `'liga' 0, 'calt' 0`) on `code` `kbd` `pre` `samp` `.font-mono`, and on everything under `[data-theme='dev']` (its headings, page numbers and SVG text are JetBrains Mono too). `=>` `!==` `->` `>=` display as typed, so students copy the right characters off the projector. Decks need no wrapper of their own; the html layout's iframe follows the same rule.

**SVG diagrams**: no background rect (let `bg-panel` show through), colours as `var(--color-*)`, viewBox around 820×560 for a split column, min font size 16.

**SVG assets**: drop into `src/assets/svg/<id>.svg`, register in `manifest.ts`, use `<Asset id="…" />`. Keep the multi-colour palette; do not convert to `currentColor`. 素材是奶白線稿配深色填色、為深底畫的，用 `<img src>` 載入所以 CSS 構不到；一律墊一塊 `bg-asset-plate` 底板再放上去（見 `SlideBodyView` 的 `TitleBody` 與 `AssetsBody`），底板外的說明文字留在面板上。`asset-plate` 在五套主題都是深色，線稿對底板 13.2–17.4:1。改成 `bg-panel` 不會報錯、稽核也不會擋（剪影的對比反而更高），但亮色主題裡輪廓線對 panel 只剩約 1.1:1 會整條不見，圖形退化成深色剪影。這塊底板是刻意的設計語言，不要拿掉。

**Demos**: build interactive pages from `src/components/demo-kit` (`docs/demo-kit.md`); browse `#/showcase/patterns` for complete examples and copy the one you need into the deck folder. No raster images in demos (stickers, mascots, screenshots from other courses are all off-limits); icons are inline SVG or text. Animation only via CSS / `setTimeout` / `requestAnimationFrame`; under `prefers-reduced-motion` everything starts on the last frame and never autoplays, and every new keyframe goes into the reduced-motion list in `index.css`. Tailwind does not see concatenated classes (`bg-${tone}`): use demo-kit's tone maps. 範例內容一律虛構，台灣繁體中文、全形標點、不用破折號。

- **Gallery files** (`src/showcase/互動範例/[abcd]-*.tsx`) share one layout: a header with 用途／容量／要改的常數／依賴 (plus 給講者的操作（畫面上不寫） where needed), a `TEXT` constant holding every fixed on-screen string (strings with values are small functions such as `TEXT.progress(done, total)`), and topic text in named constants (`INTRO`, `HINT`, `TITLE`, `EXAMPLE`; an empty `INTRO` / `HINT` hides that line). Copy the file, then change only those constants. Speaker instructions stay in the header, never on screen.
- **Jumping inside a deck**: `useJumpToStep()` (`jumpTo('budget')`, by step id) and `usePageOf()` (`pageOf('budget')`, current page number, 0 when the page was deleted; hide the button then). `SlideTemplate` provides the ids through `DeckStepsContext`, so a demo wires nothing. The older `useJumpTo(page)` still works but breaks as soon as pages are added, deleted or reordered.

**Keyboard**: `→ ↓ Space PageDown` next, `← ↑ PageUp` prev, `Home/End`, `F` fullscreen, `B` blackout, `H` hide chrome (a `05 / 09` counter then shows in the content area's bottom-right corner, over a `bleed` demo too). Typing in `input` / `textarea` / `select` / contenteditable never pages. While the course menu is open it takes the keyboard first (capture phase): `Esc` closes it and returns focus to the menu button, any paging key (including a clicker's `PageUp` / `PageDown`) only closes it, `Space` on a focused menu item activates that item, and `B` closes it and blacks out. Current step lives in the URL as `?s=N`; `?theme=<id>` previews another theme and survives paging.

## Adding a Deck

**Students**: use the `deck-guide` skill (say「我想做一份簡報」in Claude Code; `.claude/skills/deck-guide/`), or run the script yourself:

```bash
pnpm new-deck --list
pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫" --dry-run
pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫" [--theme paper] [--description "…"]
```

`new-deck` copies `src/showcase/主題範本/<starter>/` to `src/decks/<name>/` (fixing `../../../` imports to `../../`), sets `slideTitle`, empties `slideSubtitle`, sets `slideTheme` (from `--theme`, else the starter's), renames the component to `<PascalRoute>Slide`, inserts `deck('/decks/<route>', …)` above the `/* deck-guide:routes */` marker in `src/router.tsx`, and adds a card in `src/data/courses.ts` below the `/* deck-guide:courses` marker (series 我的簡報, shown first on the home page). Keep both marker comments. It never overwrites: an existing folder, route or component name stops it. Missing values (`--title` followed by another flag), `$1` in a title and quotes in a name are handled or rejected.

Deleting a page from a new deck means deleting its step **and** the demo / diagram names it imported in `slides.ts`: an unused import fails `tsc` (`noUnusedLocals`) and lint. Each starter's `slides.ts` header lists what goes with each page; run `npx tsc -p tsconfig.app.json --noEmit` afterwards.

**Maintainers** may also follow the `interactive-slide-deck` skill (`.claude/skills/interactive-slide-deck/`): it carries the layout selection guide, size budget, visual rules, image/Codex-Image flow, known traps, and the browser audit script. Manual short version:

1. Copy `src/showcase/版型示範/` (or a starter under `src/showcase/主題範本/`, one level deeper: change `../../../` to `../../`) to `src/decks/<name>/`
2. Rewrite `slides.ts` (including `slideTheme`), `demos.tsx`, `diagrams.tsx`; rename the component in `index.tsx`
3. Register a lazy route with `deck('/path', () => import('./decks/<name>').then((m) => m.Component))` in `src/router.tsx`
4. Add an entry to `publicCourses` in `src/data/courses.ts` (`series`, `week`, or neither for 參考範本), or to `internalCourses` + `internalOnlyRoutes` if it must not be published

**Done means** (both paths): `pnpm lint && pnpm build` pass; the overflow + contrast audit passes on every page in all five themes (`.claude/skills/interactive-slide-deck/scripts/audit-slides.js`; `pnpm dev` loads it automatically through `src/main.tsx`, so the browser console can run `await __slideAuditThemes('#/decks/<route>', <pages>)` for all five at once, or `await __slideAudit('#/decks/<route>?theme=<id>', <pages>)` for one; elsewhere paste the script first); every interactive page is re-measured after clicking through it (`window.__slideAuditOnce()`); and `pnpm dev:public` shows nothing under the watermark.

Full authoring guide: `docs/readme-presentation.md`. Demo parts: `docs/demo-kit.md`.
