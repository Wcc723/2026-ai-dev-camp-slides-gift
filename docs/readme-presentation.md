# 互動式簡報撰寫指南

給 AI 開發進化營學員的互動簡報版型。固定 1920×1080 的 16:9 舞台、五套主題、九種版型，內容以**內嵌互動範例**為主，程式碼是需要時才叫出來的配角。

第一次做簡報，建議直接在 Claude Code 說「我想做一份簡報」，讓 `deck-guide` 帶你走完整個流程；這份文件是規格與細節的查詢處。

---

## 專案結構

```
src/
├── main.tsx                 # 載入主題字型、掛上路由；開發模式另外載入稽核腳本（__slideAudit*）
├── router.tsx               # 路由：每一份簡報都是「用到才載入」的 deck()
├── env.ts                   # 內部版／對外版的唯一判斷點
├── themes/
│   ├── index.ts             # 五套主題的名冊、預設主題、useActiveTheme()
│   └── fonts.ts             # 五套主題用到的 Google Fonts
├── styles/
│   ├── theme.css            # token 名冊（給 Tailwind 登記）＋預設主題「進化」的值
│   ├── themes/<id>.css      # 每一套主題的實際色值、字體、圓角、邊框、陰影
│   └── index.css            # 入口：主題化 utility、動畫、減少動態效果清單
├── stage/Stage.tsx          # 內容區的等比縮放舞台
├── types/slide.ts           # SlideBody / Step / CodeLanguage 型別
├── template/SlideTemplate.tsx  # 主版型：鍵盤操作、網址同步（?s= ?theme=）、頁首頁尾的縮放倍率、H 模式的頁碼
├── pages/Home.tsx           # 首頁：我的簡報、五套主題（每張卡開啟該主題的範本）、參考範本、鍵盤說明
├── components/
│   ├── SlideBodyView.tsx    # 依 SlideBody.kind 分派到各版型
│   ├── SlideHeader.tsx / NavigationControls.tsx  # 頁首、頁尾（用 CSS zoom 跟著視窗縮放）
│   ├── MenuButton.tsx       # 課程選單：本份簡報目錄、切換主題（預覽）、所有簡報
│   ├── CodeBlock.tsx / CodeTabs.tsx / codeTheme.ts
│   ├── Asset.tsx            # 取用 SVG 素材
│   ├── Watermark.tsx        # 對外版的浮水印
│   ├── DeckError.tsx        # 一份簡報載入失敗時的錯誤頁
│   └── demo-kit/            # 互動頁的共用零件（見 docs/demo-kit.md）
├── assets/
│   ├── manifest.ts          # 素材目錄（id 有型別提示）
│   └── svg/*.svg            # 12 個素材
├── data/courses.ts          # 首頁與選單的簡報清單
├── showcase/
│   ├── 版型示範/             # #/showcase/layouts：九種版型、五套主題、色票
│   ├── 互動範例/             # #/showcase/patterns：互動元件範例集（30 頁）
│   └── 主題範本/             # #/themes/<id>：五套主題各一份範本，pnpm new-deck 從這裡複製
└── decks/<資料夾>/           # 你自己的簡報（pnpm new-deck 建立，第一次建立前不存在）

scripts/
├── new-deck.mjs             # pnpm new-deck
├── check-themes.mjs         # pnpm check:themes
└── guard-deploy.mjs         # pnpm deploy:pages 的防呆
```

### 一份簡報的檔案

| 檔案 | 內容 |
| --- | --- |
| `slides.ts` | 簡報資料：`slideTitle`、`slideSubtitle`、`slideTheme`、`steps`（每一頁的標題、導言、版型） |
| `demos.tsx` | 互動範例元件 |
| `diagrams.tsx` | SVG 圖解 |
| `index.tsx` | 套上 `SlideTemplate` 的入口，通常不用動 |

範本簡報另外會有一個純資料檔：`.tsx` 檔只能 export 元件（ESLint 的 react-refresh 規則），常數、查表、自己的 hook 放 `.ts`。

**範本畫面上的字，只在 `slides.ts` 與資料檔。** 連按鈕、標籤、單位、圖例、`aria-label`、SVG 的 `<title>` 與 `<text>` 都是；`demos.tsx`、`diagrams.tsx` 只管怎麼畫，換題材不用動。

| 範本 | 資料檔 | 只管畫的檔案 |
| --- | --- | --- |
| 進化 `evolve` | `demo-data.ts` | `demos.tsx` `diagrams.tsx` `agent-run.ts` |
| 專業 `pro` | `proposal-data.ts` | `demos.tsx` `diagrams.tsx` `glyphs.tsx` `look.ts` |
| 輕鬆 `casual` | `content.ts` | `demos.tsx` `diagrams.tsx` `curve.ts` |
| 開發者 `dev` | `talk-data.ts` | `demos.tsx` `diagrams.tsx` `code-theme.ts` |
| 紙本 `paper` | `book.ts` | `demos.tsx` `diagrams.tsx` |

資料檔照頁分段，每一段上面寫著「第 N 頁用到」與容量（最多幾項、每項幾個字，都在五套主題下塞滿測過）；帶數字的句子寫成小函式（例如 ``count: (n) => `${n} 項` ``），只改反引號裡的字。每份範本的 `slides.ts` 開頭都寫了：

- 哪些字在 `slides.ts`、哪些在資料檔
- 哪幾頁可以刪，刪的時候 import 裡要一起拿掉哪些元件名稱
- 有 markdown 程式碼的四份（開發者以外）另外提醒：`language: 'markdown'` 的程式碼裡 `*`、`**` 會變成斜體、粗體，路徑與指令（`src/**`、`pnpm test`）要包反引號；一般文字欄位不解析 markdown，不要用 `**粗體**`
- `slideSubtitle` 是頁首「簡報名稱 · 這一行」的第二段，`pnpm new-deck` 建立時會清空

導言 `description` 只寫這一頁的結論；「點一下、切換看看」這類操作提示寫在那一頁上方的註解，講的時候口頭帶。

例外是 demo-kit 零件內建的通用字：`CopyButton` 的「複製／已複製」、`FileTile` 的「讀取中／新增／已修改」、`PhaseBar`／`SceneFrame` 的「重播」、`StatusMark`／`Verdict` 念給螢幕閱讀器的「符合／不符合／部分／待確認」。它們跟題材無關，換題材通常不用管；真的要換（例如英文版），在資料檔加一個常數，再到 `demos.tsx` 接上零件的 prop（`labels`、`statusLabels`、`replayLabel`、`label`），對照表在 `docs/demo-kit.md` 的「零件內建的字」。

`index.tsx` 長這樣：

```tsx
import { SlideTemplate } from '../../template';
import { slideTitle, slideSubtitle, slideTheme, steps } from './slides';

export function FinalReportSlide() {
  return (
    <SlideTemplate title={slideTitle} subtitle={slideSubtitle} steps={steps} theme={slideTheme} />
  );
}
```

---

## 核心型別

```ts
interface Step {
  id: string;            // 唯一識別碼，也是切換動畫的 key
  title: string;         // 頁首顯示的步驟名稱
  description?: string;  // 內容區上方的導言（一行就好）
  body: SlideBody;       // 這一頁的版型與內容
}
```

`SlideBody` 有九種，其中 `split` 可以遞迴組合：

| kind | 用途 | 主要欄位 |
| --- | --- | --- |
| `title` | 章節封面 | `kicker` `heading` `lead` `assetId` `image` `byline` |
| `demo` | 內嵌 React 互動範例（主力） | `render` `caption` `bare` `bleed` |
| `html` | 內嵌原生 HTML/CSS/JS，跑在 sandbox iframe | `html` `css` `caption` |
| `diagram` | 手繪 SVG 圖解 | `render` `caption` |
| `code` | 程式碼，多筆自動變分頁 | `blocks` |
| `points` | 重點條列 | `heading` `items` |
| `assets` | 素材展示牆 | `heading` `items` |
| `table` | 表格，儲存格可放外部連結 | `heading` `columns` `rows` `note` |
| `split` | 左右分割，可巢狀 | `left` `right` `ratio` |

各版型的細節：

- `title` 的 `lead` 給陣列就會分成多段；`assetId`（素材庫共用 SVG）與 `image`（`{ src, alt }`，這份簡報專用的圖）二選一。
  `byline` 是署名行（講者・場合・日期），釘在文字欄底部，22px `faint`，上方一條 `line-soft` 分隔線；`lead` 只放「一句話說明」，署名不要寫進 `lead`。
  大標 112px，標題的視覺寬度超過約 12 個全形字時改 96px（英數算半個字）；放進 `split` 的窄欄時字級跟著欄寬縮小。
- `demo` 預設裝在一個有外框的面板裡。`bare: true` 拿掉面板，範例自己決定背景；`bleed: true`（要搭配 `bare`）連內容區的留白與導言都拿掉，範例鋪滿整個 1920×920。
- `html` 的 iframe 讀不到外層的 CSS 變數，所以會把目前主題的色票抄一份進去，寫法是 `var(--acid)`、`var(--paper)`（不是 `--color-acid`），另有 `--font-sans` `--font-display` `--font-mono` `--radius-lg` `--radius-xl` `--radius-2xl`。換主題時 iframe 會跟著換。iframe 裡的 `code` `kbd` `pre` `samp` 一樣關掉連字；`body` 照抄外層主題的連字設定（`--ligatures`、`--font-features`，「開發者」是 `none`），自己寫的 HTML 通常不用碰這兩個變數。
- `points` 的項目是 `{ text, note?, href?, accent? }`；`accent` 可用 `acid` `coral` `teal` `blue` `lime` `sky` `violet` `amber`。
- `points` 放在 `split` 的一欄裡時，卡片平均分掉整欄的高度、內容垂直置中，最後一張的底緣會對齊另一欄面板的底緣。另一欄不要給 `caption`（面板會變矮、底緣對不齊），條列 3–4 項最好看。整頁的 `points` 維持從上往下排、卡片照內容高度。
- `points` 的項目與 `table` 的儲存格都可以帶 `href`，渲染成新分頁開啟的外部連結。
- `table` 的儲存格是字串或 `{ text, note?, href?, accent?, mono? }`。一般儲存格 22px、`mono` 20px。儲存格的 `note` 會在主文上方加一行 16px `faint` 的小標（標示這一格屬於哪一類），跟 body 層級的 `note`（表格下方的補充說明）不是同一個欄位。
- `table` 儲存格的 `accent` 是「這一格是重點」：除了換成強調色，還會放大一階並加粗（26px semibold；`mono` 加 `accent` 是 22px semibold）。給概念名稱、對照表裡的新做法、KPI 的目標值用；不要整欄長句都加 `accent`，窄欄裡的長句放大之後容易擠爆。
- `split` 的 `ratio` 可用 `1:1`、`3:2`、`2:3`、`2:1`、`1:2`，預設 `1:1`。

程式碼區塊：

```ts
interface CodeBlock {
  language: CodeLanguage;
  code: string;
  filename?: string;          // 顯示在上方，多筆時也是分頁標籤
  highlightLines?: number[];  // 要強調的行（1 起算），配 6px 實心左框
}

type CodeLanguage =
  | 'html' | 'css' | 'javascript' | 'typescript' | 'jsx' | 'tsx'
  | 'json' | 'markdown' | 'yaml' | 'python'
  | 'c' | 'cpp' | 'go' | 'rust' | 'sql' | 'kotlin' | 'swift'
  | 'bash'; // bash 沒有語法色，純文字。Java 借 'cpp'，filename 寫 .java
```

`bash` 沒有語法文法，會以純文字顯示，適合終端機指令與 `--help` 的輸出。

字級跟著行數走：14 行以內放大到 22px（放在 `split` 窄欄裡有任何一行塞不下，自動退回 20px）；15–16 行 20px；超過 16 行 18px；超過 22 行 17px，超過約 30 行就該拆頁。程式碼不使用連字，`=>`、`!==`、`->`、`>=` 照原樣顯示。

### 範例

```ts
// 滿版互動範例
{
  id: 'try-it',
  title: '實際體驗',
  description: '改左邊的提示詞，右邊的回答會跟著變。',
  body: { kind: 'demo', render: PromptPlayground, caption: '示意，不是真的 AI' },
}

// 不要外框，範例自己排版
{
  id: 'agent-run',
  title: 'Agent 卡在哪一站',
  body: { kind: 'demo', render: AgentRunDemo, bare: true },
}

// 左圖右碼
{
  id: 'explain',
  title: '請求流程',
  body: {
    kind: 'split',
    ratio: '1:1',
    left: { kind: 'diagram', render: RequestFlowDiagram },
    right: { kind: 'code', blocks: [{ language: 'bash', filename: 'terminal', code: 'pnpm new-deck --list' }] },
  },
}
```

---

## 主題與配色

### 五套主題

| 主題 | id | 長相 | 適合 |
| --- | --- | --- | --- |
| 進化（預設） | `evolve` | 冷白底、深靛字、電光靛紫，淡方格底紋與漸層細線 | 課程教學、工具介紹、成果發表 |
| 專業 | `pro` | 白底、海軍藍與金色細條，襯線標題、最小圓角 | 專題提案、期末報告、對外簡報 |
| 輕鬆 | `casual` | 奶油點陣紙、粗描邊、硬邊陰影，葡萄紫 × 陽光黃、圓體字 | 學習心得、讀書會、社群分享 |
| 開發者 | `dev` | 深色編輯器、終端機綠、等寬標題與 GitHub Dark 語法色 | 技術分享、Lightning Talk、程式碼導覽 |
| 紙本 | `paper` | 淨白米紙面、墨色文字、印刷油墨強調色，沒有陰影 | 讀書會、知識整理、長篇講解 |

紙本就是這套版型原本的預設樣子；現在的預設是進化。

### 一份簡報用哪一套

寫在那份簡報的 `slides.ts`，再由 `index.tsx` 傳給 `SlideTemplate`：

```ts
import type { ThemeId } from '../../themes';
export const slideTheme: ThemeId = 'pro';
```

沒寫就用 `DEFAULT_THEME`（`src/themes/index.ts`，目前是 `evolve`）。

- 網址加 `?theme=dev` 可以臨時換一套預覽，翻頁時會保留，不會改到程式碼。
- 課程選單的「切換主題（預覽）」改的就是這個參數；選單裡的「還原成這份簡報的主題」會把它拿掉。
- 元件裡要知道目前是哪一套：`useActiveTheme()`（`src/themes`），回傳 `{ id, name, en, look, fitFor, dark }`。

### 檔案在哪

| 檔案 | 內容 |
| --- | --- |
| `src/themes/index.ts` | `ThemeId`、每一套的中英文名稱與適合場合、`DEFAULT_THEME`、`useActiveTheme()` |
| `src/styles/theme.css` | token 名冊：用 `@theme static` 登記給 Tailwind（有登記才有 `bg-acid`、`text-muted`），同時放「進化」的值當備援 |
| `src/styles/themes/<id>.css` | 每一套主題的實際值，掛在 `[data-theme='<id>']` 上 |
| `src/styles/index.css` | 主題化 utility（邊框、陰影、淡色底、底紋…） |

`theme.css` 必須用 `@theme static`：Tailwind v4 預設只輸出「有被 utility 用到」的變數，但 token 也會被 SVG 以 `var(--color-*)` 引用、被色票頁即時讀取，少了 `static` 那些變數不會出現在產出的 CSS 裡。`theme.css` 的值要跟 `themes/evolve.css` 一字不差，`pnpm check:themes` 會比對。

### token 名冊

**元件裡只寫 token，不寫色碼（hex、`rgb()`）。** Tailwind 會自動產生對應的 utility：`bg-panel`、`text-acid`、`border-line`…；SVG 寫 `var(--color-acid)`。

| 分組 | token | 用途 |
| --- | --- | --- |
| 表面 | `ink` `ink-soft` `panel` `panel-lift` `chrome` | 舞台底、下沉的表面、卡片、浮起或 hover、頁首頁尾的底 |
| 線 | `line` `line-soft` | 主要邊框、次要分隔線。「輕鬆」的 `line` 是深墨色的粗描邊；「開發者」的兩條線比亮色主題亮一截，投影時才看得到 |
| 文字 | `paper` `muted` `faint` | 主文、次要、標籤；三層壓在五種表面上都 ≥ 4.5:1 |
| 實心色塊上的字 | `on-accent` | 壓在 `bg-acid` 這類實心強調色上的字（「開發者」是深色字） |
| 強調 | `acid` `coral` `teal` `blue` | `acid` 是主強調（當前步驟、CTA、頁碼），一頁最多用兩個強調色 |
| 延伸 | `lime` `sky` `violet` `amber` `danger` | 圖解需要更多可辨識色時 |
| 第二強調 | `highlight` | **只當實心填色**（螢光筆、選中的膠囊、結論字幕），不當文字色 |
| 素材底板 | `asset-plate` | SVG 素材底下那塊深色底板 |
| 程式碼 | `code-bg` `code-hl` `code-text` `code-comment` `code-punct` `code-keyword` `code-string` `code-function` `code-number` `code-attr` `code-class` `code-selector` | 程式碼井、高亮列與語法色 |
| 語意（別名） | `ok` `warn` `error` `info` | 指向 teal、amber、danger、blue |
| 角色（別名） | `role-user` `role-client` `role-server` `role-data` | 指向 coral、blue、violet、teal，前後端與資料流圖解共用 |
| 語言（別名） | `lang-html` `lang-css` `lang-javascript` `lang-typescript` `lang-jsx` `lang-tsx` | CodeTabs 的標籤點 |
| 素材 | `icon-base` `icon-plate` `icon-coral` `icon-lime` `icon-teal` | 既有 SVG 內建的色值，僅供對照，五套主題共用 |
| 其他 | `letterbox` | 保留的 token，五套都跟 `ink` 同值，目前沒有元件使用：內容區縮放後旁邊露出來的是外層的 `bg-stage` |

強調色的 token 名稱是**角色**不是色相：每一套的 `acid` 都是主強調，但在進化是靛紫、專業是海軍藍、輕鬆是葡萄紫、開發者是終端機綠、紙本是品紅。元件寫 `text-acid` 就好，換主題時自動換成那一套的主強調。

字體 `font-sans`、`font-display`（標題）、`font-mono` 與圓角 `rounded-lg/xl/2xl/3xl` 也由主題決定。

### 主題化 utility

顏色以外的主題差異都收在這幾個 utility 裡，元件寫 `border-frame border-line elevate` 就好，不必知道現在是哪一套：

| utility | 作用 |
| --- | --- |
| `border-frame` | 面板、卡片的邊框寬度：多數 1px，「輕鬆」3px。顏色另外寫 `border-line` |
| `elevate-sm` `elevate` `elevate-lg` `elevate-menu` | 陰影的三個階與選單陰影：「輕鬆」是硬邊位移、「紙本」只有選單有陰影、「開發者」是更深的黑影 |
| `tint-<顏色>` | 不透明的淡色底：該色 14% 混進 `panel`，例如 `tint-acid`、`tint-teal`，取代 `bg-acid/14` |
| `bg-stage` | 舞台底色＋主題底紋（方格、點陣、格線或沒有） |
| `pressable` | 可以按的按鈕的按壓感（平常、hover、按下三種狀態由主題決定） |
| `marker` | 螢光筆：只畫在字的下半部，顏色是 `highlight` |
| `chrome-stripe` `kicker-prefix` `label-prefix` | 頁首頂端細條、封面 kicker 前綴（開發者 `$ `、輕鬆 `★ `）、頁首簡報名稱前綴（開發者 `~/`） |

### 對比的安全組合

文字對背景至少 4.5:1（24px 以上或 18.66px 以上粗體可以 3:1）。下面這些組合五套主題都驗過：

- `paper` `muted` `faint` 壓在 `ink` `ink-soft` `panel` `panel-lift` `chrome` 上
- 強調色當文字，壓在 `ink` `ink-soft` `panel` `panel-lift` 上
- `text-on-accent` 壓在實心強調色（`bg-acid`、`bg-teal`…）上
- `paper` `muted` 壓在 `tint-*` 上；**`faint` 與強調色文字不要壓在 tint 上**（26px 以上的大號碼可以）
- `paper` `muted` 壓在 `bg-highlight` 上；**`highlight` 永遠不當文字色**
- 程式碼語法色與 `faint` 行號壓在 `bg-code-bg`、`bg-code-hl` 上

不要用 `line` 系列當文字色。投影與直播壓縮會再吃掉一些對比，所以不要降低這些差距。

### 低透明度的填色不得單獨承擔語意

投影機做不出黑、環境光又會把黑階抬高，淡色底在教室後排會整片被吃掉。要標示狀態就再加一個實心的訊號：6px 實心左框（`points` 卡片、`CodeBlock` 的 `highlightLines` 都是這樣做）、實心 Badge、✓ ✕ 符號或一個字。

淡色底用 `tint-*` 而不是 `bg-acid/14`：半透明的底會透出舞台底紋，疊在不同表面上顏色也不一樣；`pnpm check:themes` 驗算的正是「混進 panel 的 14%」。程式碼高亮列用的是不透明的 `code-hl`，不要再自己疊透明色。

### 改色票之後

```bash
pnpm check:themes          # 全部主題
pnpm check:themes dev      # 只看一套
pnpm check:themes --table  # 另外印出每一組配對的實際數值
```

它檢查三件事：每一套主題有沒有漏宣告 token、「進化」跟 `theme.css` 是否一字不差、關鍵配對的對比（上面的安全組合）是否達標。漏掉的 token 會靜靜繼承到別套的值，對比不足則要到投影時才看得出來，所以改任何一套主題的色票之後都要跑。

〈簡報版型示範〉的「專案色票」那一頁（`#/showcase/layouts`）會即時從 CSS 變數讀出目前主題的值，改完打開那頁就能對照。

### 「開發者」是深色

它是唯一的深色主題，很多方向跟其他四套相反：`on-accent` 是深色字、`highlight` 是深色的填色、低透明度填色在深底上會更暗。四套亮色主題看起來沒問題的頁面，一定要再用 `?theme=dev` 看一次。

它的線條刻意比亮色主題亮：`line` 是 `#4b5a6c`、`line-soft` 是 `#2f3946`，對 `panel` 是 2.46:1 與 1.48:1（進化、專業、紙本約 1.6–1.9:1 與 1.3–1.5:1）。投影機做不出黑，深底上的暗線會先被環境光吃掉。框線仍然是 1px 的編輯器細線（加粗會讓每一個框、膠囊、程式碼井的尺寸都變），舞台格線只取 `line-soft` 的 55%，不跟內容搶。

標題、頁碼、頁首也是等寬字（JetBrains Mono），所以「開發者」整套關掉連字，連 SVG 圖解裡的字也一樣。其他主題只有程式碼（`code` `kbd` `pre` `samp` `.font-mono`）關掉連字。SVG 裡的等寬字用 `className="font-mono"`，不要寫 `fontFamily="var(--font-mono)"` 屬性或 style：全域規則只抓 `.font-mono`，寫成屬性的話，進化、專業、輕鬆、紙本主題的 `--`、`=>` 會變成連字（開發者主題整套關掉，所以看不出來）。另外兩個要注意的：「輕鬆」的硬邊陰影會被 `overflow` 容器裁掉（捲動清單裡的卡片不要加 `elevate`，或容器留 `pr-2 pb-2`）；「專業」的 `acid` 跟 `blue` 色相幾乎一樣，圖解要分兩種角色時用 `role-*` 或 `violet`。

### 新增第六套主題

1. 複製 `src/styles/themes/evolve.css` 改名，改選擇器與色值
2. 在 `src/styles/index.css` 加一行 `@import`
3. 在 `src/themes/index.ts` 的 `ThemeId` 與 `themes` 各加一筆
4. 跑 `pnpm check:themes <id>`，所有配對都要達標

---

## SVG 素材

素材沿用「直播用簡報工具」的 technical-editorial 風格：透明底、512×512 viewBox、奶白線稿 `#F7F2E7`、深色填色 `#121A21`、強調 `#FF6B5A` / `#C8F04B` / `#42D7C2`（這些色值只存在素材檔裡，元件不要照抄）。

**這些素材是為深底畫的。** 12 個檔案都是 `<img src>` 載入，CSS 構不到；做法是在素材底下墊一塊 `bg-asset-plate` 底板，五套主題的 `asset-plate` 都是深色，線稿對底板 13.2–17.4:1。位置在 `SlideBodyView` 的 `title` 版型（560×560 的封面畫框，素材 360px）與 `assets` 版型（176px 的內層底板，卡片本身仍是 `bg-panel`，說明文字留在面板上）。`title` 版型改放 `image` 時用的是 `bg-panel`，因為點陣圖多半是為亮底畫的。

⚠️ 這是刻意的設計語言，不是還沒改完。把素材直接放在亮色面板上不會「消失」而是「反轉」：輪廓線對 `panel` 只剩約 1.1:1 整條不見，內部深色填色卻變得很顯眼，圖形退化成深色剪影。改掉不會有錯誤訊息，稽核也擋不住，所以新版型要放素材時記得一起帶底板。

新增素材：

1. 把 SVG 放進 `src/assets/svg/<id>.svg`（**檔名就是 id**）
2. 在 `src/assets/manifest.ts` 的 `assets` 補一筆 `{ id, name, purpose, tags }`
3. 用 `<Asset id="<id>" size={220} />` 取用，`id` 會有型別提示

素材是多色技術插畫，**不要改成 `currentColor`**，會失去語意色。

---

## SVG 圖解慣例

- 不畫自己的背景矩形，讓面板的 `bg-panel` 透出來
- 顏色一律寫 `var(--color-*)`，換主題時圖解自動跟著換
- viewBox 用 16:9 附近的比例；放進 `split` 單欄時 820×560 剛好
- 文字最小 16（舞台座標）；文字壓在 SVG 色塊上一樣要過對比

參考 `src/showcase/版型示範/diagrams.tsx` 與各主題範本的 `diagrams.tsx`。

---

## 互動頁

互動頁寫在 `demos.tsx`，再用 `demo` 版型放進 `slides.ts`。

- **先找現成的**：〈互動元件範例集〉（`#/showcase/patterns`）每一頁示範一種元件，第 2 頁是目錄。看中哪一個，就把它的檔案複製到自己的簡報資料夾，只改檔案裡的常數。
  每個範例檔的開頭都寫了四件事：**用途**、**容量**（最多幾項、每項幾個字，都塞滿測過）、**要改的常數**、**依賴**（要不要連同資料夾裡的其他檔案一起複製）；需要的話還有「給講者的操作（畫面上不寫）」。
  畫面上固定的字（按鈕、標籤、單位、回饋句）都在 `TEXT` 常數裡，帶數字的句子是小函式（`TEXT.progress(done, total)`），只改反引號裡的字；跟題材有關的字放在 `INTRO`、`HINT`、`TITLE`、`EXAMPLE` 這類具名常數，`INTRO`、`HINT` 給空字串就整行不顯示。
- **同一份簡報裡跳頁**：用 demo-kit 的 `useJumpToStep()` 與 `usePageOf()`，寫頁的 `id` 而不是頁碼，刪頁、調頁序之後按鈕還是跳到對的那一頁；目標頁被刪掉時 `usePageOf` 回傳 0，按鈕就藏起來。舊的 `useJumpTo(頁碼)` 還能用，但頁序一變就會跳錯。
- **共用零件**從 `src/components/demo-kit` import（說明見 [docs/demo-kit.md](demo-kit.md)），可以直接用。
- **不要從 `src/showcase/` import**：那些是範例，之後可能被刪掉，一刪自己的簡報就壞了。用複製的。
- **不要用點陣圖**（png、webp、jpg 的貼紙、吉祥物、截圖）。圖示用 inline SVG 或文字；要素材就用 `src/assets/svg/` 的 12 個 SVG，墊 `bg-asset-plate` 底板。
- **動畫**只用 CSS、`setTimeout`、`requestAnimationFrame`，不引入動畫函式庫。基準狀態要是完整可讀的畫面；系統設定「減少動態效果」時直接停在最後一格、不自動播。新增的 keyframes 要列進 `src/styles/index.css` 最下面的 reduced-motion 清單。
- **Tailwind 不吃拼接的 class**：`bg-${tone}` 不會產生任何 CSS。依 tone 換色要查表（demo-kit 的 `solidBg`、`tintBg`…）。
- 範例內容一律虛構，台灣繁體中文、全形標點。一頁只講一件事，字少、字大。

---

## 舞台與尺寸

頁首與頁尾**不在舞台裡**：它們貼齊視窗上下緣、撐滿整個寬度，尺寸照 1920×1080 時寫（頁首 84、頁尾 76），再跟著視窗等比縮放。倍率是 `SlideTemplate` 的 `useChromeScale` 算的：

```
k = min(視窗寬 / 1920, 視窗高 / 1080)，夾在 0.66 到 1.5 之間
頁首高 = 84 × k、頁尾高 = 76 × k（用 CSS zoom，字會重新排版，不是點陣放大，一樣銳利）
```

中間的內容區是 1920×920 的舞台，用 `transform: scale()` 等比縮放、置中，倍率是「塞進剩下空間」的那個值。所以：

- **16:9 的視窗**（約 1267×713 到 2880×1620 之間）：內容區的倍率剛好也是 k，整個畫面就是一張等比縮放的 1920×1080。1280×720 時是 0.67 倍
- **比 16:9 寬或窄的視窗**：頁首頁尾照樣滿版，內容區置中，旁邊露出舞台底紋
- **小視窗與 4:3 投影機**：k 停在下限 0.66，頁首頁尾不再縮小，按鈕才點得到；內容區照寬度繼續縮，1024×768 時約 0.53 倍，16px 的字只剩約 8.5px。上台前把瀏覽器縮成投影機的大小看一次，字太小的頁就拆成兩頁

課程選單的下拉面板會用 `1/k` 抵銷頁首的 zoom，維持固定的 CSS 像素，小視窗下選單的字不會跟著變小。

因此**內容區的排版都直接寫舞台像素**，不需要寫 RWD：

```
1080 = 頁首 84 + 內容區 920 + 頁尾 76（1920×1080 的視窗；其他 16:9 的視窗整組乘上 k）
內容區 px-12 py-9（左右 48、上下 36）→ 可用 1824 × 848
有一行導言（description，24px）時 → 約 1824 × 785
demo 版型 bleed: true → 整個 1920 × 920
按 H 隱藏頁首頁尾 → 內容區變成 1920 × 1080
```

字級參考（舞台像素）：主文 24（一頁只有一句話時 24–32）、次要 19–22、程式碼 20（14 行以內 22）、標籤最小 16、封面大標 112（較長的標題 96）。頁首的步驟標題在 1920×1080 時是 28，跟著 k 縮放。

對外版的浮水印也放在內容區裡（右上角，離內容區上緣 20、右緣 48），跟內容一起縮放；按 `H` 時跟著內容區的角落走。

按 `H` 收起頁首頁尾時，內容區的右下角（離右緣 48、下緣 8）會出現一顆小頁碼（`05 / 09`，16px，`chrome` 底），講者才知道講到第幾頁。它不擋點擊；`bleed` 的 demo 在 H 模式下右下角會被它蓋住一小塊。

---

## 簡報操作

| 按鍵 | 動作 |
| --- | --- |
| `→` `↓` `Space` `PageDown` | 下一步 |
| `←` `↑` `PageUp` | 上一步 |
| `Home` / `End` | 第一步 / 最後一步 |
| `F` | 全螢幕 |
| `B` | 黑幕（任意鍵離開） |
| `H` | 隱藏頁首頁尾（內容區佔滿整個 16:9，右下角改顯示頁碼） |
| `Esc` | 關閉課程選單 |

- 簡報筆送出的就是 `PageUp` / `PageDown`
- 左上角的課程選單由上而下是：課程首頁、**本份簡報目錄**（每一頁的頁碼與頁名，點了直接跳頁，打開時目前這一頁會捲進視野；超過 12 頁而且視窗高度 900 以上時目錄自己捲動，下面標「往下捲還有 N 頁」，其他情況整段展開）、切換主題（預覽）、參考範本、各系列的簡報（五份主題範本收在「主題範本」一組）
- 選單開著時它先接手鍵盤：`Esc` 關閉並把焦點還給選單鈕；翻頁鍵（含簡報筆的 `PageUp` / `PageDown`）第一下只關選單、不翻頁，選單不會一直蓋在投影上；焦點在選單裡的按鈕或連結時，`Space` 是按下它而不是翻頁；`B` 會順便收掉選單再進黑幕
- 游標在 `input`、`textarea`、`select` 或可編輯區塊裡時，方向鍵與空白鍵交還給範例，不會翻頁
- 點過 `html` 版型的 iframe 之後焦點會落在 iframe 裡，父層收不到鍵盤事件。srcDoc 內有一段轉發程式會把翻頁鍵 `postMessage` 回簡報，所以操作過範例還是能直接用鍵盤翻頁
- 目前步驟記在網址 `?s=3`，可以直接跳頁或分享單頁連結
- 網址加 `?theme=<主題 id>` 臨時換主題，翻頁時保留；左上角課程選單的「切換主題（預覽）」也是改這個參數
- 頁尾的進度條每一段都可以點擊跳頁
- 翻頁動畫是 CSS（`.slide-enter`，輕鬆主題會彈一下、開發者主題只淡入）而非 JS 動畫函式庫：元素的基準狀態就是可見的，內容不會因為動畫沒跑完而看不到

---

## 新增一份簡報

### 用 `pnpm new-deck`（建議）

```bash
pnpm new-deck --list   # 列出五份範本與適合的場合
pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫" --dry-run
pnpm new-deck --from pro --name 期末報告 --route final-report --title "期末報告：AI 客服知識庫"
```

| 參數 | 說明 |
| --- | --- |
| `--from` | 要複製的範本：`evolve` `pro` `casual` `dev` `paper`。選結構最接近你大綱的那一份，不一定要跟主題同一套 |
| `--name` | `src/decks/` 底下的資料夾名稱，可以用中文 |
| `--route` | 網址的最後一段，只能用小寫英文、數字與連字號：`final-report` → `#/decks/final-report` |
| `--title` | 簡報標題（頁首與首頁卡片顯示的名稱） |
| `--theme` | 換成別套主題（預設跟範本同一套） |
| `--description` | 首頁卡片上的一句話說明（可省略） |
| `--dry-run` | 只印出會做什麼，不動任何檔案 |

它做四件事：

1. 把 `src/showcase/主題範本/<範本>/` 整個複製到 `src/decks/<name>/`，並修正 import 的相對路徑
2. 改 `slides.ts` 的 `slideTitle`（`slideSubtitle` 清空、給 `--theme` 就改 `slideTheme`），把 `index.tsx` 的元件改名成 `<Route 轉大駝峰>Slide`（`final-report` → `FinalReportSlide`）
3. 在 `src/router.tsx` 的 `/* deck-guide:routes */` 標記上方加一行 `deck('/decks/<route>', …)`
4. 在 `src/data/courses.ts` 的 `/* deck-guide:courses` 標記下方加一筆，歸在首頁最上面的「我的簡報」

這兩行標記註解是腳本找位置用的，請不要刪。腳本只會新增、不會覆蓋：目標資料夾、路由或元件名稱已經存在就直接停下來。

建好之後內容還是範本的示範內容：從 `slides.ts` 開始一頁一頁改，互動頁與圖解的字在資料檔（見上面〈一份簡報的檔案〉）。

不需要的頁面從 `steps` 陣列刪掉，**`slides.ts` 開頭 import 的那一頁元件名稱也要一起刪**：沒用到的 import 會讓型別檢查（`noUnusedLocals`）與 lint 失敗。每份範本 `slides.ts` 的開頭都列了每一頁要拿掉哪些名稱；資料檔裡那一頁的常數留著不會報錯。刪完跑一次 `npx tsc -p tsconfig.app.json --noEmit`，沒有錯誤才算刪乾淨。

### 用 Claude Code

在 Claude Code 說「我想做一份簡報」，`deck-guide` skill 會訪談、推薦主題、跟你確認大綱，再用 `pnpm new-deck` 建立、一頁一頁填內容並驗證。

### 手動建立

1. 複製 `src/showcase/版型示範/` 或一份主題範本到 `src/decks/<資料夾>/`。主題範本多一層資料夾，import 裡的 `../../../` 要改成 `../../`（`src/decks/X/` 是兩層：`../../template`）
2. 改寫 `slides.ts`（包含 `slideTheme`）、`demos.tsx`、`diagrams.tsx`，`index.tsx` 改元件名稱
3. 在 `src/router.tsx` 加路由：`deck('/decks/my-deck', () => import('./decks/<資料夾>').then((m) => m.MyDeckSlide))`
4. 在 `src/data/courses.ts` 的 `publicCourses` 補一筆：給 `series` 就歸到那個系列（`MY_DECKS_SERIES` 是「我的簡報」）、給 `week` 就歸到 Week N、都不給就歸在「參考範本」。
   只給自己看的簡報改放 `internalCourses`，路由註冊在 `internalOnlyRoutes`，見下面的〈內部版與對外版〉

路由都是「用到才載入」：一份簡報壞掉（import 名稱打錯、檔案存到一半），只有它自己的網址會顯示錯誤頁（`DeckError`，會印出錯誤訊息），首頁與其他簡報照常。

### 完成的標準

1. `pnpm lint && pnpm build` 通過
2. 逐頁稽核溢出與對比：開著 `pnpm dev` 的瀏覽器分頁，在 DevTools console 執行 `await __slideAuditThemes('#/decks/<route>', <總頁數>)`，五套主題一次跑完（只跑一套：`await __slideAudit('#/decks/<route>?theme=<主題 id>', <總頁數>)`）。**五套主題都要過**，因為任何人都能從選單切換主題。
   稽核腳本是 `.claude/skills/interactive-slide-deck/scripts/audit-slides.js`，`pnpm dev` 會自動載入（`src/main.tsx`，build 出來的網站不含它）；`pnpm preview` 或部署後的網址要先把整份檔案貼進 console 執行一次
3. 互動頁要把按鈕都點過、等動畫播完，再用 `__slideAuditOnce()` 量一次：揭曉、展開之後才出現的內容最常溢出
4. `pnpm dev:public` 看對外版：右上角有浮水印，內容不要被它壓到

溢出的修法順序：刪字 → 收緊間距 → 縮字級（最小 16）→ 拆成兩頁。不要用捲軸。

---

## 內部版與對外版

同一份程式碼有兩種面貌，由環境變數 `VITE_DECK_MODE` 切換，唯一的判斷點是 `src/env.ts`。

| | internal（內部版） | public（對外版） |
| --- | --- | --- |
| 簡報 | 全部看得到 | `internalCourses` 那幾份整份 tree-shake 掉，連標題字串都不在產物裡 |
| 浮水印 | 不顯示 | 每一頁內容區的右上角顯示六角學院商標 |
| 何時是這個模式 | `pnpm dev` | `pnpm dev:public`、`pnpm build`、`pnpm preview`、`pnpm deploy:pages` |

`import.meta.env.VITE_DECK_MODE` 是 build 時就被換成字面值的常數，不是執行期判斷，
所以對外版的產物裡內部簡報是「根本沒被打包」而不是「連不到」。三個 .env 檔都要進版控：
少了 `.env` 的那一行，Vite 就換不掉這個變數，整段會退回執行期判斷，內部簡報反而會被打包出去。

要新增一份只給自己看的簡報，兩邊都要動，沒有自動關聯：

- `src/data/courses.ts` 的 `internalCourses`（少一筆＝選單看不到）
- `src/router.tsx` 的 `internalOnlyRoutes`（少一筆＝路由連不上），一樣用 `deck()` 寫

`internalCourses` 目前是空的，機制留著等下一份不公開的簡報。〈版型示範〉原本放在那裡，
後來改成公開：它只是版型與色票的參考標準，沒有不能給人看的內容；而且擺在內部版有個
實際的壞處：浮水印只在對外版渲染，內部版永遠看不到，等於整個 repo 沒有任何一頁能
驗證浮水印會不會壓到內容。

⚠️ tree-shaking 還依賴 `package.json` 的 `sideEffects` 宣告。少了它，Rollup 會把簡報的
`demos.tsx` / `diagrams.tsx` 當成有副作用而整個保留：路由確實連不到，但程式碼還是
進了對外產物。

浮水印在 `src/components/Watermark.tsx`：`SHOW_WATERMARK` 是總開關（改成 `false` 整個元件會被 tree-shake 掉），
位置改 `WATERMARK_POSITION` 一行即可，四個角落的座標都已經定義好。它放在縮放的內容區裡、
座標是舞台像素（離內容區邊緣上下 20、左右 48），`pointer-events-none`，
按 `H` 隱藏頁首頁尾時跟著內容區的角落走，按 `B` 黑幕時會被黑幕蓋掉。

### ⚠️ 本地端看到的不等於部署出去的

`pnpm dev` 跑的是內部版，部署出去的不是。兩種模式的差異在平常開發時完全看不到，
所以**發佈前一定要看一次對外版**：

```bash
pnpm dev:public   # 對外版 + 熱更新，開發途中用這個
pnpm preview      # 真正的建置產物，deploy 前用這個
```

三個會安靜出事的地方：

- **新簡報預設是對外的。** 放進 `publicCourses` 就等於發佈出去（`pnpm new-deck` 就是放在這裡）。
  只給自己看的簡報必須同時放進 `internalCourses` 和 `internalOnlyRoutes`，漏掉任何一邊
  都不會在本地報錯，而是直接上線。
- **`pnpm dev` 永遠看不到浮水印。** demo 如果把右上角塞滿，本地看起來正常，
  只有 `pnpm dev:public`（或 `pnpm preview`）才會疊在一起。
  右上角是量過的：〈版型示範〉當時 10 頁，逐頁掃四個角落，撞到內容的元素數是
  右上 0 ／右下 6 ／左下 7 ／左上 9，右上是唯一 0 衝突的角落（細節見 `Watermark.tsx` 的註解）。
  右上之所以空著，是導言的 `max-w-[1560px]` 讓右上永遠留一塊。
  但**新的頁面與新簡報不會自動安全**：任何把內容推到右上的版面都要重新確認，
  `bleed` 的 demo 拿掉了留白與導言，右上角整塊都是範例的，更要看一次。
- **從內部簡報 import 東西，會把它整份拉回對外產物。** 移除是靠「沒有任何地方引用到」
  達成的，共用或對外的程式碼只要有一行 `import` 指向內部簡報，
  隔離就破了，而且 build 依然是綠的看不出來。要用就用複製的。

改 `.env` 不用手動重啟，Vite 偵測到就會自己重啟 dev server。
但 `VITE_*` 的值會被打進前端產物，任何人打開網站都讀得到：
這幾個檔案是用來切模式的，不要拿來放密鑰。

---

## 開發指令

```bash
pnpm dev            # 開發伺服器（內部版）
pnpm dev:public     # 開發伺服器（對外版）：不用 build 就能看到浮水印與過濾後的選單
pnpm new-deck       # 從主題範本建立一份新簡報（--list、--dry-run、--help）
pnpm check:themes   # 五套主題的 token 完整性與對比檢查
pnpm lint           # ESLint
pnpm build          # TypeScript 編譯 + Vite 建置（對外版）
pnpm preview        # 預覽建置產物
pnpm deploy:pages   # 建置並發佈到 GitHub Pages（原始儲存庫會被防呆擋下）
```

只想做型別檢查、不產出檔案：`npx tsc -p tsconfig.app.json --noEmit`。
