---
name: interactive-slide-deck
version: 2026-12-07
description: 本專案（AI 開發進化營互動簡報版型）的技術規格與修改流程：九種版型、1920×920 內容區的尺寸預算、五套主題的 token 與主題化 utility、對比硬規則、SVG 圖解、素材與 Codex Image 生圖、demo-kit 共用零件，以及交付前五套主題都要跑的溢出與對比稽核。Trigger「改這一頁／加一頁投影片」「修改既有簡報的版型或配色」「這個版型怎麼用、尺寸多少」「色票、token、主題怎麼寫」「新增第六套主題」「寫互動 demo、畫 SVG 圖解」「加素材、生圖」「跑稽核、內容溢出、對比不足」。學員從零做一份新簡報（訪談、選主題、定大綱、建立、排練）改用 deck-guide，它會在需要規格時回來讀這份。
---

# 互動式教學簡報：規格與修改流程

本專案是固定 16:9 的教學簡報系統。頁首 84、頁尾 76（1920×1080 時的尺寸）貼齊視窗、撐滿寬度，用 CSS `zoom` 跟著視窗等比縮放（倍率 k 夾在 0.66–1.5）；中間 1920×920 的內容區是等比縮放的舞台。16:9 的視窗下，整個畫面就是一張等比縮放的 1920×1080。
外觀由五套主題決定：`evolve` 進化（預設）、`pro` 專業、`casual` 輕鬆、`dev` 開發者（唯一的深色）、`paper` 紙本（這套版型原本的樣子）。
元件只寫 token，換主題不必改任何一行元件。內容以**內嵌互動範例**為主，程式碼是需要時才叫出來的配角。

**核心原則：一頁只講一件事，能互動就不要只放圖，能放圖就不要只放字。**

## 跟 deck-guide 的分工

| 情境 | 用哪一份 |
| --- | --- |
| 學員從零做一份自己的簡報：訪談、選主題、定大綱、`pnpm new-deck`、填內容、排練、部署 | `deck-guide`。它管流程與內容，需要規格時回來讀這份 |
| 修改既有簡報：改一頁、加一頁、換版型、修溢出或對比 | 這份 |
| 查規格：版型欄位、尺寸預算、token、主題化 utility、對比規則、SVG 慣例、素材、生圖、稽核 | 這份 |
| 改系統本身：新增或調整主題、改共用元件與 demo-kit、從零重建 | 這份（`references/theme-system.md`、`references/rebuild.md`） |

## 不適用

- 純文件、部落格文章、README：直接寫 Markdown
- 需要逐頁自由排版、拖拉定位的簡報：用「2026-直播用簡報工具」那套 canvas
- 一次性的臨時展示：開個 HTML 檔比較快

## 開工前必讀（依序）

這套系統的尺寸、token、版型都是硬規格，憑印象寫會在最後的稽核被打回。**以程式碼為準。**

1. `src/types/slide.ts`：`SlideBody`、`Step`、`CodeLanguage` 的型別就是版型的合約
2. `src/showcase/版型示範/slides.ts`（`#/showcase/layouts`，11 頁）：九種版型各有實例；第 3 頁是五套主題對照、第 4 頁是即時讀值的色票
3. `src/themes/index.ts`、`src/styles/theme.css`、`src/styles/index.css`：主題名冊、token 名冊、主題化 utility 與動畫
4. `src/components/demo-kit/index.ts`：共用零件的一句話索引；實際長相看 `#/showcase/patterns` 第 3–4 頁「零件盒」
5. `CLAUDE.md`：儲存庫政策、內部版與對外版

`CLAUDE.md`、`docs/readme-presentation.md`、`docs/demo-kit.md` 與這份 skill 在 2026-12-03 傍晚對過一次程式碼。
之後程式碼再改，文件難免落後；任何一份跟程式碼對不上時，以程式碼為準，並回頭把文件改掉。

---

## 流程

### Step 1：先規劃步驟大綱，不要直接寫 code

列出每一頁的「概念 → 版型」對應，跟使用者確認之後再動手：

```
1. cover        title    課程封面
2. problem      split    圖解（舊做法的問題）+ 程式碼
3. try-it       demo     互動體驗：讓學員自己踩一次坑
4. concept      split    圖解（新做法）+ 程式碼
5. try-it-2     demo     互動體驗：對照組
6. recap        points   重點回顧
```

- **每一頁只承載一個概念**。講不完就拆成兩頁，不要把版面塞滿。
- **概念 → 體驗 → 概念 → 體驗** 的節奏比「連續五頁講解」有效。
- 只有真的需要逐行讀的程式碼才給 `code` 版型；示意性質的用圖解。
- 互動頁先到 `#/showcase/patterns` 找現成的元件，找不到再自己寫。
- 開場給 `title`，收尾給 `points`。

版型的完整選用指南見 `references/layouts.md`。

### Step 2：從主題範本建立（`pnpm new-deck`），或複製版型示範

**不要從零開始。** 兩條路：

**A. 從五份主題範本之一建立（建議）**

```bash
pnpm new-deck --list      # 列出範本
pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫" --dry-run
pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫"
# 選用：--theme <id> 換成別套主題、--description "<一句話>" 首頁卡片的說明
```

`scripts/new-deck.mjs` 會：

1. 把 `src/showcase/主題範本/<範本>/` 複製到 `src/decks/<name>/`，修正 import 的相對路徑
2. 改 `slides.ts` 的 `slideTitle`、把 `slideSubtitle` 清空、給 `--theme` 時改 `slideTheme`；`index.tsx` 的元件改名成 `<route 轉 PascalCase>Slide`
3. 在 `src/router.tsx` 的 `/* deck-guide:routes */` 標記上方加 `deck('/decks/<route>', …)`
4. 在 `src/data/courses.ts` 的 `/* deck-guide:courses` 標記下一行加一筆，`series: MY_DECKS_SERIES`（首頁最上面的「我的簡報」）

`--from` 選**結構最接近大綱**的範本，外觀用 `--theme` 另外指定。`--route` 只能小寫英文、數字、連字號。
它只會新增、不會覆蓋：資料夾、路由或元件名稱已經存在就停下來。**那兩行 `deck-guide:` 標記不要刪。**
參數漏值（`--title` 後面直接接別的旗標）會被擋下；標題裡有 `$1`、名稱裡有引號也都正確處理或擋下。

| `--from` | 範本 | 網址 | 頁數 |
| --- | --- | --- | --- |
| `evolve` | `src/showcase/主題範本/進化-我的AI開發工作流` | `#/themes/evolve` | 9 |
| `pro` | `src/showcase/主題範本/專業-專題提案` | `#/themes/pro` | 10 |
| `casual` | `src/showcase/主題範本/輕鬆-學習心得` | `#/themes/casual` | 10 |
| `dev` | `src/showcase/主題範本/開發者-技術分享` | `#/themes/dev` | 9 |
| `paper` | `src/showcase/主題範本/紙本-讀書會導讀` | `#/themes/paper` | 9 |

**範本畫面上的字只在 `slides.ts` 與一個資料檔**（進化 `demo-data.ts`、專業 `proposal-data.ts`、輕鬆 `content.ts`、開發者 `talk-data.ts`、紙本 `book.ts`），
連按鈕、單位、圖例、`aria-label`、SVG 的 `<title>` 都是；`demos.tsx`、`diagrams.tsx` 只管怎麼畫。資料檔照頁分段，每段寫了容量（最多幾項、每項幾個字，都在五套主題下塞滿驗過）。
每份 `slides.ts` 開頭寫了：字在哪裡、哪幾頁可以刪（連同要拿掉的 import）；有 markdown 程式碼的四份（開發者以外）另外寫了 `*` 陷阱。
**刪頁時 import 也要刪**：沒用到的 import 會讓 `tsc`（`noUnusedLocals`）與 lint 失敗。改這幾份範本時也要守住這條規則。

**B. 複製版型示範（要九種版型都有一頁可以參考時）**

```bash
cp -r "src/showcase/版型示範" "src/decks/課程名稱"
```

`src/decks/X/` 跟 `src/showcase/版型示範/` 一樣在 `src` 底下兩層，import 路徑不用改（按週分資料夾的 `src/weekN/課程名稱/` 也一樣）。
版型示範匯出的 `slideTheme` 是 `'evolve'`，複製之後照 Step 3 改成要的主題，並照 Step 6 手動註冊。

一份簡報固定四個檔案，資料可以再拆出 `.ts`：

| 檔案 | 內容 |
| --- | --- |
| `slides.ts` | 標題、主題、步驟與版型 |
| `demos.tsx` | 互動範例元件 |
| `diagrams.tsx` | SVG 圖解 |
| `index.tsx` | 套上 `SlideTemplate` 的入口 |
| `*.ts`（選用） | 資料常數、hook。範本裡的 `demo-data.ts`、`talk-data.ts` 都是。`.tsx` 只能 export 元件（`react-refresh` 的 lint 規則） |

資料夾可以用中文，路由用英文 kebab-case。

### Step 3：寫 slides.ts 與 index.tsx

```ts
import type { Step } from '../../types/slide';
import type { ThemeId } from '../../themes';

export const slideTitle = '課程名稱';
export const slideSubtitle = '期末成果分享';   // 頁首顯示「簡報名稱 · 這一行」；不要就給空字串（index.tsx 會 import 它）
export const slideTheme: ThemeId = 'evolve';  // evolve | pro | casual | dev | paper

export const steps: Step[] = [
  {
    id: 'unique-id',        // 也是切換動畫的 key，同一份簡報內不可重複
    title: '頁首顯示的步驟名稱',
    description: '內容區上方的導言，一句話，可省略',
    body: { kind: 'demo', render: MyDemo, caption: '一句話說明這在示範什麼' },
  },
];
```

```tsx
import { SlideTemplate } from '../../template';
import { slideTheme, slideTitle, slideSubtitle, steps } from './slides';

export function MyCourseSlide() {
  return (
    <SlideTemplate title={slideTitle} subtitle={slideSubtitle} steps={steps} theme={slideTheme} />
  );
}
```

- `slideTitle`、`slideSubtitle`、`slideTheme` 各自寫在一行、從行首開始寫（`slideTheme` 要帶 `: ThemeId`）：`pnpm new-deck` 只認行首的 `export const …` 那一行，值換行或寫法不同就改不到，只會印警告請你手動改。
- 沒傳 `theme` 就用 `DEFAULT_THEME`（`evolve`）。網址加 `?theme=dev` 可以臨時換一套預覽，課程選單的「切換主題」改的也是這個參數，翻頁會保留。
- 封面（`title`）的講者・場合・日期寫在 `byline`，不要塞進 `lead`：`byline` 釘在文字欄底部、22px `faint`、上方一條分隔線。
- 頁的 `id` 除了當切換動畫的 key，也是 demo-kit `useJumpToStep` / `usePageOf` 跳頁用的名字，取有意義的英文（`budget`、`risks`）。
- `description` 是講者的提詞，也是學員的閱讀線索。寫「試試看：⋯」「注意⋯」這種帶動作的句子，不要重複標題。
  有導言時內容區少掉約 63px（見 Step 4 的尺寸）。

### Step 4：寫 demos.tsx 與 diagrams.tsx

**尺寸（舞台像素）**：內容區 1920×920，扣掉 `px-12 py-9` 剩 **1824×848**；有一行導言時約 **1824×785**。
`demo` 給 `bleed: true`（要搭配 `bare: true`）會拿掉留白與導言，鋪滿整個 1920×920。按 `H` 收起頁首頁尾時內容區變 1920×1080，但版面要以 920 高為準；這時右下角會多一顆頁碼，`bleed` 的 demo 右下角不要放要看的東西。
頁首頁尾跟著視窗縮放（見 `references/layouts.md` 的尺寸預算），內容區永遠以舞台像素排版，不用管視窗多大。

**互動範例（demos.tsx）**

- **先找 demo-kit**：`import { … } from '../../components/demo-kit'`。按鈕、狀態圓章、假視窗、終端機、對話泡泡、提示詞卡、檔案圖示、動畫 hook、箭頭、游標都有現成的，每一個都五套主題驗過。用法見 `references/demo-kit.md`。
- **要用範例集的元件就複製檔案**：把 `src/showcase/互動範例/<組>-*.tsx` 整個複製到自己的資料夾，只改常數。**不要從 `src/showcase/` import**，範例之後可能被刪，自己的簡報會跟著壞。
  每個範例檔開頭都寫了用途、容量、要改的常數、依賴；畫面上固定的字在 `TEXT`，題材字在 `INTRO`、`HINT`、`TITLE`、`EXAMPLE` 這類具名常數（`INTRO`、`HINT` 給空字串就不顯示）。自己寫新元件也照這個寫法，字不要寫死在 JSX 裡。
- **同一份簡報裡跳頁**用 `useJumpToStep()` + `usePageOf()`（寫頁的 `id`，刪頁、調頁序之後還是對的，目標頁被刪掉時 `usePageOf` 回傳 0 就把按鈕藏起來）。`useJumpTo(頁碼)` 是舊寫法，頁序一變就跳錯。
- 等寬字已經全域關掉連字（`code` `kbd` `pre` `samp` `.font-mono` 與整套 `dev`），不要再自己包 `font-variant-ligatures: none`。
- 顏色只寫 token 與主題化 utility：`bg-panel` `text-muted` `border-frame border-line` `elevate` `tint-teal` `pressable` `marker`。完整清單見 `references/visual-rules.md`。
- 依 prop 換色要查表（demo-kit 的 `solidBg` `toneText` `tintBg` `toneBorder` `toneEdge`）。Tailwind 不吃拼接的 class，`bg-${tone}` 不會產生任何 CSS，也不會報錯。
- 字級要撐得起舞台：主文 24–32、說明 19–22、標籤最小 16。內容寬度用 `w-full max-w-[1400px]` 之類撐開，不要縮在中間一小塊。
- 互動之後才出現的內容（揭曉、展開、播完動畫）也要塞得進上面的尺寸。
- 動畫只用 CSS、`setTimeout`、`requestAnimationFrame`，不要引入動畫函式庫。基準狀態要是完整可讀的畫面；`prefers-reduced-motion` 時直接停在最後一格、不自動播。現成的 `animate-*` 與 demo-kit 的 hook 都已經處理好。
- 有輸入框很好（`SlideTemplate` 已處理打字不翻頁）。

**SVG 圖解（diagrams.tsx）**

- **不畫背景矩形**，讓面板的 `bg-panel` 透出來
- 顏色一律 `var(--color-*)`，換主題時圖解自動跟著換
- viewBox 用 820×560（放進 `split` 單欄剛好），滿版可用 900×480
- 文字最小 16，一定要有 `<title>`

完整視覺規則見 `references/visual-rules.md`。

### Step 5：需要圖片時

依序考慮：

1. **既有 SVG 素材庫**：`src/assets/manifest.ts` 有 12 個技術插畫素材，用 `<Asset id="api-server" />` 取用。
   素材是奶白線稿配深色填色、為深底畫的，用 `<img src>` 載入所以 CSS 構不到，**一律墊一塊 `bg-asset-plate` 底板**（五套主題都是深色）。
   `title` 與 `assets` 版型已經內建底板，直接用就對了。
2. **手繪 SVG 圖解**：流程、關係、對照這類結構性內容，一律手繪，不要生圖。
3. **Codex Image**：只有在需要點陣插圖、示意畫面、風格化視覺時才用，而且要先取得使用者同意（提示詞會送到 OpenAI、用的是使用者的 Codex 額度）。

主題範本與互動元件範例集刻意**一張點陣圖都沒有**（範例集參考的課程專案，只移植了互動寫法，沒有搬任何圖片）。
自己的簡報要用點陣圖可以，放在 `src/decks/<名稱>/images/`，而且要在五套主題下都看過：`title` 版型的 `image` 墊的是 `bg-panel`，在 `dev` 是深色。

Codex Image 的流程見 `references/images.md`。產圖前要先選路線：

| | A. 深底板素材（預設） | B. 紙面素材（淺色版） |
| --- | --- | --- |
| 長相 | 奶白線稿 + 近黑填色 | 深墨線稿 + 紙色填色 |
| 放在哪 | `bg-asset-plate` 深色底板上 | 直接放在亮色表面上 |
| 五套主題 | 都正常 | **`dev` 下會消失**（深墨線稿壓在深色面板上） |
| normalize | 預設 | 加 `--light` |
| 跟現有 12 個 | 一致，可混用 | **不能混用** |

學員可以從選單把任何一份簡報切到 `dev`，所以**一律走 A**；B 只剩「確定不會被切到深色主題」的場合。

### Step 6：註冊（用 `pnpm new-deck` 建立的可以跳過）

1. `src/router.tsx`：在 `/* deck-guide:routes */` 上方加一行

   ```tsx
   deck('/decks/my-course', () => import('./decks/課程名稱').then((m) => m.MyCourseSlide)),
   ```

   `deck()` 是「用到才載入」的路由：一份簡報壞掉只會在它自己的網址顯示錯誤頁（`DeckError`），首頁與其他簡報照常。
2. `src/data/courses.ts` 的 `publicCourses` 加一筆：給 `week` 歸到 Week N、給 `series` 歸到該系列（`MY_DECKS_SERIES` 是首頁最上面的「我的簡報」）、兩者都沒有就歸到「參考範本」。`theme` 只用來在首頁標示。
3. 不能公開的簡報改放 `internalCourses`，同時在 `router.tsx` 的 `internalOnlyRoutes` 加路由，兩邊沒有自動關聯。

### Step 7：驗證（不可跳過）

```bash
pnpm lint && pnpm build
pnpm check:themes        # 有改 src/styles/themes/ 或 theme.css 才需要
```

（多人或多個 agent 共用同一份 `dist` 時，改用 `npx tsc -p tsconfig.app.json --noEmit` 與 `npx eslint <檔案>`。）

然後**開瀏覽器實測**。這套系統有三類問題只有跑起來才看得到：

- **內容溢出**：內容區高度是固定的，多一行字就會被裁掉
- **對比不足**：五套主題的表面差很多，某一套過了不代表其他套也過
- **白屏**：某一個模組壞掉時整頁可能是空的，而空白頁沒有溢出、也沒有對比問題

`pnpm dev` 會自動載入 `scripts/audit-slides.js`（`src/main.tsx`，只在開發模式；build 出來的網站不含它），
在 console（或瀏覽器 MCP 執行 JavaScript 的工具）直接跑，**五套主題都要過**：

```js
await __slideAuditThemes('#/decks/my-course', 9);                    // 五套一次跑完
await __slideAuditThemes('#/decks/my-course', 9, ['evolve', 'dev']); // 只跑其中幾套
```

`pnpm preview`、部署後的網址或其他專案沒有自動載入，先把整份腳本貼進 console 執行一次。
按 `H` 收起頁首頁尾時也能量（根節點的 `data-chrome="hidden"` 讓它略過頁首檢查）。

`__slideAudit(路由, 總頁數, 等待毫秒 = 350)` 跑單一主題（主題寫在路由上：`?theme=dev`），逐頁量：白屏、溢出（`main` 裡 overflow 不是 visible 的元素）、DOM 文字對比、SVG 文字對比。
SVG 文字會跟**它底下的 SVG 色塊**比對，字級會換算成舞台像素再決定門檻（≥24，或 ≥18.66 粗體，用 3:1）。

**互動頁要點過按鈕再量。** `__slideAudit` 只量載入時的畫面；揭曉、展開、動畫播完之後才出現的內容，常常才是溢出的那一刻。停在那一頁：

```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const results = [];
for (const button of document.querySelectorAll('main button')) {
  button.click();
  await wait(600);
  results.push(__slideAuditOnce());
}
await wait(4000);                       // 自動播放的終點
results.push(__slideAuditOnce());
results.filter((r) => r.blank.length || r.overflow.length || r.contrast.length || r.svgContrast.length);
```

計時之後才出現的按鈕（例如 Agent 停下來問你的 `AskCard`）要等一下再跑一輪；會跳頁的按鈕（目錄、議程）量完要回到原頁。一樣五套主題都要做。

**每一份報告都必須全部通過才算完成。** 溢出的處理順序：刪字 → 收緊間距 → 縮字級（最小 16）→ 拆頁。不要用捲軸，簡報不該需要捲動。

稽核量不到的，要自己看截圖：

- `marker`、`chrome-stripe` 這類 `background-image`（稽核只讀 `background-color`）
- 壓在點陣圖上的字
- 「輕鬆」主題的硬邊陰影被 overflow 容器裁掉
- 行尾只剩一兩個字的孤字（`TailText` 可以避免，但只有截圖看得出來）
- 減少動態效果（DevTools → Rendering → `prefers-reduced-motion: reduce`）時的畫面是否完整
- 對外版的浮水印：`pnpm dev:public` 才看得到，位置在內容區右上角，不要把內容推到那裡

---

## 硬規則（違反就是 bug）

| 項目 | 規則 |
| --- | --- |
| 色彩 | 只用 token 與主題化 utility。元件裡不寫 hex、不寫 `rgb()`；SVG 用 `var(--color-*)` |
| 主題 | 元件不判斷現在是哪一套主題來換顏色，交給 token。不要在單一頁硬套 `data-theme`，主題是整份的。五套主題都要過稽核 |
| 尺寸 | 直接寫舞台像素，不寫 RWD。內容區 1920×920，可用 1824×848（有導言約 1824×785） |
| 對比 | 文字對背景 ≥ 4.5:1（≥24px 或 ≥18.66px 粗體可以 3:1）。安全組合見 `references/visual-rules.md`；`highlight` 只當填色、永遠不當文字色 |
| 語意 | **低透明度與淡色填色不得單獨承擔語意。** 投影機做不出黑、環境光會抬高黑階，淡色底在教室後排會被吃掉。狀態一定要再配一個實心訊號：6px 左框、實心 Badge、✓✕ 符號或文字 |
| 淡色底 | 用不透明的 `tint-*`，不要用 `bg-x/14` |
| 動畫 | 只用 CSS、`setTimeout`、`requestAnimationFrame`，**不要引入 JS 動畫函式庫**（理由見 `references/rebuild.md`）。新增 keyframes 要列進 `index.css` 的 reduced-motion 清單 |
| 素材 | SVG 素材不要改成 `currentColor`。一定要墊 `bg-asset-plate`。改成 `bg-panel` 不會報錯、稽核也不會擋，但輪廓線會整條不見 |
| 共用 | 不從 `src/showcase/` import，要用就複製 |
| 文字 | 台灣繁體中文、全形標點，不用破折號。範本與範例集畫面上的字放在 `slides.ts`、資料檔或 `TEXT` 常數，不寫死在 JSX 裡 |
| 跳頁 | 同一份簡報裡跳頁寫頁的 `id`（`useJumpToStep`、`usePageOf`），不寫頁碼 |

## 交付檢查清單

- [ ] `pnpm lint` 與 `pnpm build` 都通過（改了主題 CSS 再加 `pnpm check:themes`）
- [ ] 稽核在 `evolve` `pro` `casual` `dev` `paper` 五套主題下全部通過（白屏、溢出、對比、SVG 對比）
- [ ] 互動頁點過每一個按鈕、等自動播放結束，`__slideAuditOnce()` 也全部通過
- [ ] 互動範例真的能操作，不是靜態畫面；減少動態效果時停在完整的最後一格
- [ ] 鍵盤 `→` `←` `Home` `End` 翻頁正常，輸入框打字不會翻頁
- [ ] 路由與 `courses.ts` 都註冊了，首頁與課程選單看得到
- [ ] 沒有在元件裡寫死色碼，沒有從 `src/showcase/` import
- [ ] 若有新增素材，`manifest.ts` 補了 metadata 且 `AssetId` 有型別提示

## 參考文件

| 檔案 | 內容 |
| --- | --- |
| `references/layouts.md` | 九種版型的欄位、選用決策表、尺寸預算、字級 |
| `references/visual-rules.md` | token 分組、主題化 utility、對比規則與安全組合、SVG 圖解慣例 |
| `references/theme-system.md` | 主題怎麼套上去、每套主題要宣告的 token、`pnpm check:themes`、新增第六套主題、換預設主題 |
| `references/demo-kit.md` | demo-kit 共用零件、互動元件範例集、五份主題範本 |
| `references/images.md` | 素材庫用法、Codex Image 生圖與後製流程 |
| `references/rebuild.md` | 系統架構、重建順序、**已知陷阱**、設計取捨 |
| `scripts/audit-slides.js` | 瀏覽器內的白屏、溢出與對比稽核 |
| `scripts/normalize.py` | 把生成圖吸附回素材色票，並自動裁切置中 |
| `scripts/plate.py` | 把去背後的標記合成到深色圓角底板（favicon 用）。理由不是「簡報是深色」而是**標記本身是奶白線稿**，favicon 會出現在未知背景上 |

---

## 版本

版本以日期定義（`YYYY-MM-DD`）。同一天內若修改多次，加上 24 小時制時間（`YYYY-MM-DD-HHMM`）。
更新時同步修改本檔 frontmatter 的 `version` 與下方紀錄。

### 2026-12-07

- 安全檢查：Codex Image 要先取得使用者同意；`pnpm new-deck` 不認得的參數直接報錯（`--dry-run=true` 也算 dry-run），`--name` 只收中英文、數字、`-`、`_`；
  `SlideTemplate` 只接受自己頁面裡 iframe 送來的按鍵訊息；`guard-deploy.mjs` 的 remote 網址正規化涵蓋結尾斜線、`ssh://` 與 ssh 別名。

### 2026-12-03-2100

- `pnpm dev` 自動載入 `scripts/audit-slides.js`（`src/main.tsx` 的 `import.meta.env.DEV` 分支，build 不含），不必再貼 12KB 的腳本。
- 稽核腳本新增 `__slideAuditThemes(路由, 總頁數, 主題清單?)`，五套主題一次跑完；按 `H` 收起頁首時不再誤報「找不到頁首標題」
  （`SlideTemplate` 根節點加了 `data-chrome="shown|hidden"`）。用法註解的頁數改成 11，破折號拿掉。
- `scripts/normalize.py` 註解的 title 版型畫框改成 560px。
- 〈版型示範〉匯出 `slideTheme`（`'evolve'`）並傳給 `SlideTemplate`；第 7 頁的範例程式碼改成現行寫法（`deck()` 路由、`theme`／`subtitle`）。
- 課程選單：矮視窗只剩外層一層捲動，放不下時底部有「往下捲還有更多」；超過 12 頁而且視窗夠高時目錄才自己捲動並標「往下捲還有 N 頁」。

### 2026-12-03-1925

- 再對一次程式碼，只更正文件：`slideTitle` 那三行的限制改成「從行首寫、值不換行」（`new-deck` 只認行首，註解不會被改到）；
  `layouts.md` 的 `heading` 實高約 60、`bash` 以外十七種語言都有高亮；`visual-rules.md` 的 CodeTabs 語言點；`theme-system.md` 的主題卡欄數；
  `references/demo-kit.md` 的 `pillClass` 三種高度、`SceneFrame` 座標框上限、專業範本第一頁的頁名。

### 2026-12-03-1900

- **頁首頁尾跟著視窗等比縮放**：`SlideTemplate` 新增 `useChromeScale`，k = clamp(0.66, min(w/1920, h/1080), 1.5)，`SlideHeader`、`NavigationControls` 用 CSS `zoom` 套上去（尺寸照 1920×1080 寫）。
  16:9 的視窗下整個畫面等於一張等比縮放的 1920×1080（1280×720 時內容區 0.67 倍，以前是 0.61）；4:3 的投影機 k 停在 0.66，內容區照寬度縮（1024×768 約 0.53 倍）。
  上一版「固定 CSS 像素、不縮放」的說法全部更正（`layouts.md` 的尺寸預算、`rebuild.md` 的陷阱 2 與取捨表）。
- **課程選單**：「課程首頁」下面多了「本份簡報目錄」（點了直接跳頁，打開時目前這一頁捲到清單中間）；選單開著時先接手鍵盤：`Esc` 關閉、翻頁鍵第一下只關選單不翻頁、`B` 順便收掉選單。下拉面板用 `1/k` 抵銷 zoom，字維持固定的 CSS 大小。
- **`H` 收起頁首頁尾時**，內容區右下角顯示頁碼（`05 / 09`）。
- **首頁**：「主題範本」區併進五張主題卡（點卡片開啟該主題的範本）；課程選單仍把五份範本收成「主題範本」一組。
- **`title` 新增 `byline?: string`**：講者・場合・日期，釘在文字欄底部、22px `faint`、上方一條分隔線。封面畫框上緣補上 `--chrome-stripe-height`，四邊的白邊一樣寬（畫框仍是 560×560）。
  `layouts.md` 的封面規格同步更正：大標 112／96（不是 88）、畫框 560（不是 420）。
- **`points` 放在 `split` 裡時撐滿整欄高度**（`auto-rows-[1fr]`、內容垂直置中），底緣對齊另一欄的面板；另一欄不要給 `caption`。
- **`table` 的 `accent`** 從「只換文字色」改成「換色＋放大一階＋加粗」：26px semibold（`mono` 22px）。cell 的 `note` 小標改成 `leading-tight`、`tracking-[0.08em]`。
- **`CodeBlock`**：14 行以內放大到 22px，塞不下自動退回 20px。
- **等寬字全域關掉連字**（`index.css`：`code` `kbd` `pre` `samp` `.font-mono` 與整套 `dev`），`html` 版型的 iframe 跟著外層（新變數 `--ligatures`、`--font-features`）。
- **`dev` 主題的線條調亮**：`line` `#344050` → `#4b5a6c`（對 panel 2.46:1）、`line-soft` `#222a35` → `#2f3946`（1.48:1），舞台格線改用 `line-soft` 的 55%。`--frame-width` 維持 1px。
- **demo-kit**：新增 `useJumpToStep`、`usePageOf`、`DeckStepsContext`（`useJumpTo` 保留但不建議）；`FileTile` 新增 `width`（預設 128）；`TreeRow` 新增 `plainName`；`AiBubble` 的寬度上限改成 `min(100% − 頭像, max(84%, 560px))`；`TailText` 補上 `limit` 何時調、上限多少的說明。
- **互動元件範例集**：每個元件檔開頭統一成用途／容量／要改的常數／依賴（加上給講者的操作），畫面上的字收進 `TEXT` 與具名常數；`c-decision` 改用 `useJumpToStep`；`ClickReveal` 的欄數跟著卡片張數走。`references/demo-kit.md` 補上這套寫法。
- **五份主題範本**：畫面上的每一個字都搬到 `slides.ts` 與資料檔（`demo-data.ts`、`proposal-data.ts`、`content.ts`、`talk-data.ts`、`book.ts`），每段資料都寫了容量；`slides.ts` 開頭統一寫字在哪裡、哪幾頁可以刪、markdown 的陷阱。專業範本刪掉 `pages.ts`，跳頁改用頁的 `id`。
- `pnpm new-deck`：參數漏值、標題含 `$1`、名稱含引號都會正確處理或擋下。
- 開工前必讀的「文件有些段落寫於單一主題時期」那段改寫：這一輪已經把 `CLAUDE.md`、`docs/` 與這份 skill 對過程式碼。

### 2026-12-03

- **五套主題**：`evolve` 進化（新預設）、`pro` 專業、`casual` 輕鬆、`dev` 開發者（深色）、`paper` 紙本（原本的淨白米紙面）。
  名冊在 `src/themes/index.ts`，色值在 `src/styles/themes/<id>.css`，`theme.css` 改成 token 名冊加預設主題的值。
  一份簡報用哪套寫在 `slides.ts` 的 `slideTheme`；網址 `?theme=` 與課程選單可以臨時切換；元件用 `useActiveTheme()` 讀。
- 新增 token：`chrome`（頁首頁尾底色）、`highlight`（第二強調，只當填色）、`asset-plate`（素材底板）、`code-*`（語法色，`codeTheme.ts` 改成全部讀 `var(--color-code-*)`）。
- **素材底板從 `bg-paper` 改成 `bg-asset-plate`**：`dev` 的 `paper` 是淺色文字色，拿來當底板會變亮、素材輪廓線整條消失。
- 新增主題化 utility（`src/styles/index.css`）：`border-frame`、`elevate-sm/elevate/elevate-lg/elevate-menu`、`tint-*`（取代 `bg-x/14`）、`pressable`、`marker`、`bg-stage`、`chrome-stripe`、`kicker-prefix`、`label-prefix`，以及 demo-kit 用的 `animate-*` 與 `caret-blink`。
- 新增 `pnpm check:themes`（`scripts/check-themes.mjs`）：驗每套主題的 token 完整性、預設主題跟 `theme.css` 一致、關鍵配對的對比。
  `references/visual-rules.md` 不再寫單一組對比數字。
- **頁首頁尾滿版**：84、76 改成固定 CSS 像素貼齊視窗，只有內容區 1920×920 縮放（`Stage` 改吃 `width`、`height`，用 ResizeObserver 量父層）。
  `H` 收起時內容區變 1920×1080。`demo` 新增 `bleed`。尺寸預算不變（1824×848，有導言約 1824×785）。
- 新增 `src/components/demo-kit/` 共用零件、互動元件範例集 `#/showcase/patterns`（30 頁）、五份主題範本 `#/themes/<id>`。
  範例集的互動手法移植自另一門課程的簡報專案，沒有搬任何圖片。
- 新增 `pnpm new-deck`（`scripts/new-deck.mjs`）：從主題範本建立簡報到 `src/decks/<名稱>/`，自動註冊路由與首頁「我的簡報」。
  Step 2 改成「從主題範本建立或複製版型示範」。
- 路由改成用到才載入（`src/router.tsx` 的 `deck()` 加 `DeckError`），一份簡報壞掉不再拖垮整個網站。
- `CodeLanguage` 新增 `json` `markdown` `yaml` `python` `c` `cpp` `go` `rust` `sql` `kotlin` `swift` `bash`（`bash` 沒有文法，以純文字顯示；Java 借 `cpp`）。
- `scripts/audit-slides.js`：新增白屏偵測；SVG 文字改成跟它底下的 SVG 色塊比對，字級換算成舞台像素再決定 3:1 或 4.5:1；顏色改用 canvas 換算（`tint-*` 的 computed 值是 `color(srgb …)`，用正規表示式抓數字會誤判）；底色每次量測都重讀 `--color-ink`。
  稽核流程改成五套主題都跑、互動頁點過按鈕再用 `__slideAuditOnce()` 量。
- 新增 `references/theme-system.md`、`references/demo-kit.md`；`layouts.md`（`html` 版型 iframe 可用的變數、`bleed`、語言）、`images.md`、`rebuild.md` 同步更正。
- description 跟新的 `deck-guide` 分工：學員從零做簡報走 deck-guide，這份管規格與修改。

### 2026-08-15

- `--color-letterbox` 改成跟 `--color-ink` 同值（淨白米 `#F4F1E8`），舞台邊界隱形。
  原本放深色是為了避免「翻淺之後上下多出兩條亮帶」，實際看過之後決定不要那兩條：
  深色框反而把 16:9 的邊界畫得很明顯。token 仍然分開，以便單獨調整。
- 〈版型示範〉從 `internalCourses` 改到 `publicCourses`。它只是版型與色票的參考標準，
  沒有不能公開的內容；而擺在內部版有個實際壞處：浮水印只在對外版渲染，
  等於整個 repo 沒有任何一頁能驗證浮水印會不會壓到內容。
  雙模式機制原封不動保留，`internalCourses` 與 `internalOnlyRoutes` 現在是空的。
- 浮水印的位置第一次在這個 repo 量到：`pnpm dev:public` 下逐頁掃四個角落，
  撞到內容的元素數是右上 0 ／右下 6 ／左下 7 ／左上 9。右上維持不變。
- `scripts/normalize.py` 新增 `LIGHT_TOKENS` 與 `--light` 旗標，支援產「紙面素材」
  （深墨線稿 + 紙色填色，不需要底板）。`references/images.md` 補上兩條路線的決策表、
  prompt 寫法差異，以及淺色版特有的兩個陷阱：亮色像素會被吸成紙白（實測亮黃綠會落在
  紙色而不是 lime，圖形整個消失）、以及 opacity 要往上調而不是往下調（附換算表）。

### 2026-08-14-2240

- 色票由深色改為 technical-editorial light（淨白米紙面 `#F4F1E8` + 墨色文字 `#211F19`）。
  token 名稱維持不變但改成「角色」語意：`acid` 現在是品紅、`lime` 是松綠。
  新增 `--color-letterbox`（投影舞台外框）與 `--color-on-accent`（實心強調色上的挖空文字）；
  語意色 / 角色色 / 語言色共 14 個 token 改成 `var()` 別名，theme.css 的「改色只改這一段」現在是真的。
- 透明階整體上調一階（底色 `/8` → `/14`、強調底色 `/16` → `/20`、邊框 `/35`~`/45` → `/55`），
  並新增硬規則「低透明度填色不得單獨承擔語意」。
- 12 個 SVG 素材檔案零修改，改在 `SlideBodyView` 的 `TitleBody`（420px 畫框）與 `AssetsBody`
  （176px 內層底板）墊 `bg-paper` 深色底板。`--color-icon-*` 對照 token 刻意沒有跟著轉亮色。
- `scripts/audit-slides.js` 的 `STAGE_BG` 改成執行期讀 `--color-ink`，不再寫死深色值。
- 舊的課程簡報移回原專案 `2026-interactive-presentive`，本專案只剩 `src/showcase/版型示範`（10 頁，
  仍是 internal-only）。internal / public 雙模式機制原封不動保留，`publicCourses` 目前是空陣列，
  對外版首頁走 `Home.tsx` 的空狀態。

### 2026-08-11-2320

- 依「Markdown 與 AI」那份簡報的實作經驗修正 `references/images.md` 的去背流程：
  `remove_chroma_key.py` 的 `--despill` 會把暖色壓成黑色（洋紅 key 壓 R/B 向 G），
  關掉之後它仍會把亮黃判成 key 挖成透明，所以多色插畫改成自己做 RGB 距離硬切 + 內縮；
  另補上輸出檔已存在時要加 `--force`，否則會靜靜沿用上一輪的舊檔。
- 補上「`ink` 描邊在 `bg-panel` 上等於隱形」這條：`ink` 與 `panel` 只差一階，
  兩者誰亮誰暗都一樣看不見（換成亮色主題後仍然成立）。包在其他色塊外的描邊消失沒關係，
  但只靠 `ink` 存在的元素會整個不見，用連通區填色單獨挑出來改色即可。

### 2026-08-11-1930

- `title` 版型的 `lead` 改成 `string | string[]`，給陣列就分段渲染；
  新增 `image` 欄位（`{ src, alt }`）放這份簡報專用的點陣圖，與 `assetId` 二選一。
- `scripts/normalize.py` 第三個參數可以指定色票組合（預設仍是 favicon 用的四色）。
  **多色插畫一定要自己指定並帶上 `ink`**：少了它，near-black 的填充會被吸到最接近的亮色，整張圖會爛掉。

### 2026-08-11-1900

- 新增第九種版型 `table`（支援連結儲存格）。規格見 `references/layouts.md`，
  實例在 `src/showcase/版型示範/slides.ts` 的 `table` 步驟。

### 2026-08-11-1724

- 依實際跑過一輪 Codex Image 的結果修正 `references/images.md`：
  產出檔名是 `exec-<uuid>.png` 而非 `ig_<hash>.png`、尺寸 1254 而非 1024（會隨版本變，改用 `*.png` 比對）；
  codex 會自行迭代多張，要取 mtime 最新的那張。
- 補上兩條實測結論：生成圖的顏色一定會漂移（只信形狀、事後吸附回色票），
  以及淺色線條圖示必須自帶深色底板才能在未知背景上存活。這是圖示自身筆畫顏色的結果，
  跟簡報主題是深是亮無關。

### 2026-08-11

- 初版。對應簡報系統改版為 1920×1080 固定舞台、八種 `SlideBody` 版型、`@theme static` 色票、CSS 翻頁動畫的狀態。
- 保留一份參考簡報：`src/showcase/版型示範`（版型與色票的活文件）。
