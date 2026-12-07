# 版型規格與選用

型別定義在 `src/types/slide.ts`，分派邏輯在 `src/components/SlideBodyView.tsx`。實例在 `src/showcase/版型示範/slides.ts`（`#/showcase/layouts`，每種至少一頁）。
所有版型的外觀都由主題決定（邊框寬度、圓角、陰影、字體），欄位與尺寸在五套主題下都一樣。

## 選用決策表

| 你想做的事 | 版型 |
| --- | --- |
| 開場、章節分隔 | `title` |
| 讓學員自己操作、對照前後差異 | `demo` |
| 示範原生 HTML / CSS / JS 的行為 | `html` |
| 解釋流程、關係、資料流向 | `diagram` |
| 需要逐行讀的程式碼 | `code` |
| 收尾、重點回顧、規則清單 | `points` |
| 介紹可用的視覺素材 | `assets` |
| 規格對照、資源清單、要放外部連結 | `table` |
| 一邊看圖一邊看碼 | `split` |

判斷卡住時的順序：**能互動就 `demo` → 能畫圖就 `diagram` → 再考慮 `code` / `points`**。連續兩頁以上都是 `code` 或 `points`，通常代表這段內容應該改成互動或圖解。
要做互動頁之前，先到 `#/showcase/patterns` 找現成的元件（見 `demo-kit.md`）。

## 各版型欄位

### title：章節封面

```ts
{
  kind: 'title',
  kicker?: string,
  heading: string,
  lead?: string | string[],
  assetId?: AssetId,
  image?: { src: string; alt: string },
  byline?: string,
}
```

- `kicker`：小標，acid 色、`font-display`、28px，放週次或分類（`Week 01`、`Slide System`）。
  前面會自動加上主題的前綴字（`kicker-prefix`：「開發者」是 `$ `、「輕鬆」是 `★ `，其他主題沒有）
- `heading`：大標 112px；視覺寬度超過約 12 個全形字（英數算 0.55 個）時改 96px。以 `TitleBody` 的 `headingEms` 為準。
  字級寫成 `min(固定值, cqw)`：整頁封面取固定值，放進 `split` 的窄欄時跟著欄寬縮小
- `lead`：導言 30px，兩到三行，只放「一句話說明」。**給陣列就會分成多段**
- `byline`：署名行（講者・場合・日期），釘在文字欄底部、22px `faint`、上方一條 `line-soft` 分隔線。
  進化、開發者、紙本三份範本的開場頁用它（進化直接寫在 `slides.ts`、開發者由 `TALK` 組成、紙本是 `SESSION.byline`；專業與輕鬆的封面是自己的 demo，署名在資料檔的 `COVER`）。署名不要寫進 `lead`
- `assetId`：右側 560×560 畫框內的共用 SVG 素材（素材 360px）。畫框是一層 panel 襯紙包住 `bg-asset-plate` 深色底板，頂端接主題的 `chrome-stripe`，上緣多留一條細條的高度，四邊白邊一樣寬。底板五套主題都是深色：
  素材是奶白線稿配深色填色、為深底畫的，直接放在亮色面板上輪廓線會消失、只剩深色剪影。
  **不要改成 `bg-panel`**，改了不會報錯、稽核也擋不住，但素材會全部退化
- `image`：這份簡報專用的點陣圖，與 `assetId` 二選一。畫框是 `bg-panel`（點陣圖多半為亮底畫），
  所以在 `dev` 主題下圖會壓在深色面板上，要切過去看一次。圖放在 `src/decks/<名稱>/images/`，`import` 進來再帶 `src`。詳見 `images.md`

### demo：內嵌 React 互動範例（主力）

```ts
{ kind: 'demo', render: ComponentType, caption?: string, bare?: boolean, bleed?: boolean }
```

- `render`：元件本身，寫在同資料夾的 `demos.tsx`
- `caption`：下方的一句話說明（18px、faint）
- `bare: true`：不套面板外框，元件自己決定背景。主題範本與範例集的互動頁幾乎都是 bare
- `bleed: true`：連內容區的留白（`px-12 py-9`）與導言都拿掉，元件鋪滿整個 1920×920。**要搭配 `bare: true`**，
  不然還是會畫一層面板。這一頁的 `description` 不會顯示

元件內部要自己控制寬度（建議 `w-full max-w-[1400px]` 之類），否則會縮在舞台中間顯得空曠。
不 bare 時外層是 `Panel`：`p-10`（上下左右各 40）、`border-frame`、`overflow-auto`，元件被裁到就會被稽核抓到。

### html：sandbox iframe 內的原生 HTML

```ts
{ kind: 'html', html: string, css?: string, caption?: string }
```

- 在 `sandbox="allow-scripts"` 的 iframe 內執行，與簡報樣式完全隔離；`html` 內可以直接寫 `<script>`
- iframe 讀不到外層的 CSS 變數，`SlideBodyView` 會把目前主題的值抄一份進去（`IFRAME_TOKENS`）。寫法是 `--acid`，**不是** `--color-acid`：
  - 顏色：`--ink` `--ink-soft` `--panel` `--panel-lift` `--line` `--line-soft` `--paper` `--muted` `--faint` `--on-accent`
    `--acid` `--coral` `--teal` `--blue` `--lime` `--sky` `--violet` `--amber` `--danger` `--highlight`
  - 字體：`--font-sans` `--font-display` `--font-mono`
  - 圓角：`--radius-lg` `--radius-xl` `--radius-2xl`
  - 連字：`--ligatures` `--font-features`（照抄外層主題，「開發者」是 `none`，`body` 已經套上，通常不用碰）
  - **沒有** `--chrome` `--asset-plate` `--code-*`，也沒有 `border-frame`、`elevate`、`tint-*` 這些 utility
- iframe 的 `body` 預設：置中、`padding: 40px`、底色 `var(--ink-soft)`、字色 `var(--paper)`、`font-family: var(--font-sans)`、20px、行高 1.7；
  `color-scheme` 跟著主題（`dev` 是 dark）。字型跟主頁面載入同一條 Google Fonts 網址。`code` `kbd` `pre` `samp` 不使用連字（同主頁面）
- 換主題（`?theme=`）時 iframe 會重新掛載，範例的狀態會重來
- srcDoc 內含一段按鍵轉發程式，焦點在 iframe 裡時仍能用鍵盤翻頁

### diagram：手繪 SVG 圖解

```ts
{ kind: 'diagram', render: ComponentType, caption?: string }
```

圖解放在 `Panel` 裡，等比放大填滿面板寬度（高度不足時由 viewBox 留白）。撰寫慣例見 `visual-rules.md`。

### code：程式碼

```ts
{ kind: 'code', blocks: CodeBlock[] }

interface CodeBlock {
  language: CodeLanguage;
  code: string;
  filename?: string;
  highlightLines?: number[];   // 1 起算
}

type CodeLanguage =
  | 'html' | 'css' | 'javascript' | 'typescript' | 'jsx' | 'tsx'
  | 'json' | 'markdown' | 'yaml' | 'python'
  | 'c' | 'cpp' | 'go' | 'rust' | 'sql' | 'kotlin' | 'swift'
  | 'bash'; // bash 沒有語法色，純文字。Java 借 'cpp'，filename 寫 .java
```

- 多筆 `blocks` 會自動變成分頁，分頁標籤用 `filename`，沒有就用語言名稱（`bash` 顯示成 `Shell`）
- `highlightLines` 標出這一頁要講的行：底色是不透明的 `code-hl`，再加一條 6px 的 acid 左框
- 字級跟著行數走：**14 行以內 22px**（有任何一行塞不下，例如放在 `split` 的窄欄，自動退回 20px）、15–16 行 20px、
  超過 16 行 18px、超過 22 行 17px，超過約 30 行就該拆頁或精簡。短程式碼不用刻意補行數去撐版面
- 不使用連字：`=>` `!==` `->` `>=` 照原樣顯示（`index.css` 全域關掉，`CodeBlock` 的 `<pre>` 也再寫一次當保險）
- 語法色是主題的 `--color-code-*`，五套主題都驗過對 `code-bg` 與 `code-hl` ≥ 4.5:1
- `bash` 在 prism-react-renderer 裡沒有文法，以純文字顯示（終端機指令、`--help` 輸出用）；其他十七種都有高亮。
  要加別的語言：`CodeLanguage`、`CodeTabs.tsx` 的 `languageLabels` 與 `languageDots` 都要補（後兩個是 `Record<CodeLanguage, …>`，漏了 tsc 會報錯）

### points：重點條列

```ts
{ kind: 'points', heading?: string, items: PointItem[] }

interface PointItem { text: string; note?: string; href?: string; accent?: Accent }
type Accent = 'acid' | 'coral' | 'teal' | 'blue' | 'lime' | 'sky' | 'violet' | 'amber';
```

- 每張卡片是 `tint-<accent>` 淡色底 + 6px 實心左框 + 號碼，`accent` 預設 `acid`。主文 28（緊湊 26）、`note` 21（緊湊 19）
- **整頁**的 `points` 從上往下排、卡片照內容高度
- **放在 `split` 的一欄裡**時，卡片平均分掉整欄的高度（`auto-rows-[1fr]`，下限仍是內容高度）、內容垂直置中，
  最後一張的底緣對齊另一欄面板（demo、diagram、code）的底緣。另一欄不要給 `caption`（面板會變矮、底緣對不齊），
  條列 3–4 項最好看；項目太多時 `ul` 會在欄裡捲動，要拆頁
- `href` 會把主文渲染成外部連結（底線 + 外部箭頭，色跟著 `accent` 走，hover 轉 acid），
  給收尾頁要留的延伸資源用。`note` 不吃連結，要放連結就放在 `text`
- 項目數 > 4 時自動切換到緊湊排版
- **上限 6 項**。超過就拆頁，不要靠捲軸

### assets：素材展示牆

```ts
{ kind: 'assets', heading?: string, items: AssetItem[] }

interface AssetItem { id: AssetId; label?: string; note?: string }
```

不給 `label` / `note` 時自動用 `manifest.ts` 的 `name` 與 `purpose`。

素材外圍有一塊 176px 的 `bg-asset-plate` 深色底板（理由同 `title` 的畫框），卡片本身維持 `bg-panel`，
說明文字留在面板上，才不會動到 `paper` / `faint` 的階層。

### table：表格（可放外部連結）

```ts
{ kind: 'table', heading?: string, columns: string[], rows: TableRow[], note?: string }

interface TableCell { text: string; note?: string; href?: string; accent?: Accent; mono?: boolean }
type TableRow = (string | TableCell)[];
```

- 儲存格四種寫法：純字串（等同 `{ text }`）、`{ text, mono: true }`、`{ text, href }`、`{ text, note }`
- 儲存格的 `note` 是**主文上方**的 16px faint 小標（`font-display`、`leading-tight`、`tracking-[0.08em]`、下方留 4px），
  用來標示這一格屬於哪一類（例如技巧名稱）；跟 body 層級的 `note`（表格下方 19px 的補充說明）
  同名但不是同一個東西。兩者同時用的時候，下方那句不要只是把小標改寫一遍
- `href` 渲染成 `<a target="_blank" rel="noreferrer">`，預設 blue 底線加一個 16px 外部連結箭頭，hover 轉 acid
- `accent` 是「這一格是重點」：換成強調色（一般儲存格預設 `paper`、連結儲存格預設 `blue`），**同時放大一階並加粗**：
  26px semibold（`mono` 加 `accent` 是 22px semibold）。22px 細字只換顏色，投影時反而比上面 16px 的小標還不起眼，所以三件事一起做。
  給第一欄的概念名稱、對照表裡的新做法、KPI 的目標值用；**不要整欄長句都加**，窄欄裡的長句放大之後容易擠爆。值同 `points` 的 `Accent`
- `mono: true` 用 `font-mono` 20px，給版本號、檔名、API 名稱這類內容
- `heading` 同 `points` 的 40px 標題
- 欄位文字 22px、表頭 18px。列高會依列數自動收緊（≤6 列 `py-5`、7–8 列 `py-4`、9 列以上 `py-3`）
- **上限約 10 列 × 4 欄**。超過就拆頁，這個版型不會出現捲軸，塞不下就是直接被裁掉

適合放課程參考資料、API 對照表、版本相容性、規格比較。**不要拿來當程式碼排版工具**，需要逐行讀的東西給 `code`。

### split：左右分割

```ts
{ kind: 'split', left: SlideBody, right: SlideBody, ratio?: SplitRatio }
```

- `ratio`：`1:1`（預設）`3:2` `2:3` `2:1` `1:2`，兩欄之間 `gap-8`（32）
- `left` / `right` 各自又是完整的 `SlideBody`，**可以再放 `split`** 拼出三欄或四宮格

常用組合：

| 組合 | ratio | 場景 |
| --- | --- | --- |
| diagram + code | `1:1` | 概念圖配實作 |
| diagram + code | `2:3` | 程式碼較長時 |
| html + code | `1:1` | 執行結果配原始碼 |
| demo + points | `3:2` | 互動配說明（demo 不給 caption，兩欄底緣才對齊） |
| points + demo（bare） | `3:2` 或 `1:1` | 主題範本常用：左邊條列、右邊一個小互動 |

`split` 會告訴兩欄「你在 split 裡」（`SlideBodyView` 內部的 `InSplitColumn`，沒有匯出），目前只有 `points` 用它來撐滿整欄。

## 尺寸預算

頁首、頁尾**不在舞台裡**，但跟著視窗等比縮放：

```
k = clamp(0.66, min(視窗寬 / 1920, 視窗高 / 1080), 1.5)     ← SlideTemplate 的 useChromeScale

視窗 = 頁首 84 × k（滿版，CSS zoom）
     + 內容區舞台 1920×920（transform: scale，塞進剩下的空間、置中）
     + 頁尾 76 × k（滿版，CSS zoom）

內容區左右 padding 48、上下 36  →  實際可用 1824 × 848
```

- **16:9 的視窗**（約 1267×713 到 2880×1620）：內容區的倍率剛好也是 k，整個畫面等於一張等比縮放的 1920×1080。1280×720 時 0.67 倍
- **比例不是 16:9**：頁首頁尾照樣撐滿寬度，只有內容區置中，旁邊露出 `bg-stage` 的底紋
- **小視窗與 4:3 投影機**：k 停在下限 0.66（再小按鈕就點不到），內容區照寬度繼續縮。1024×768 時內容區約 0.53 倍
- 頁首頁尾的尺寸寫的是 1920×1080 時的像素，`zoom` 會重新排版，字一樣銳利。課程選單的下拉面板用 `1/k` 抵銷，維持固定的 CSS 像素
- `HEADER_HEIGHT`、`FOOTER_HEIGHT`（`src/stage/Stage.tsx`）是 1920×1080 時的高度，實際高度要乘 k；內容區永遠以 1920×920 的舞台像素排版

內容區再往下扣：

| 元素 | 高度 |
| --- | --- |
| `description`（一行，24px × `leading-relaxed`） | 約 39 + gap 24，可用高度剩約 785 |
| `caption` | 約 27 + gap 16 |
| `points` / `table` 的 `heading` | 約 60（40px × 行高 1.5）+ gap 24~32 |
| `table` 的 `note` | 約 31 + gap 24 |
| `code` 的分頁列（多筆 blocks 時） | 約 50 + gap 16 |
| 面板 padding（`Panel` 的 `p-10`） | 80 |
| 面板邊框（`border-frame`） | 多數主題上下共 2、「輕鬆」上下共 6 |

| 情況 | 內容區 | 可用 |
| --- | --- | --- |
| 一般 | 1920×920 | 1824×848，有導言約 1824×785 |
| `demo` + `bare` + `bleed` | 1920×920 | 1920×920（沒有留白、沒有導言） |
| 按 `H` 收起頁首頁尾 | 1920×1080 | 1824×1008。版面仍以 920 高為準，H 只是多出空間 |

對外版的浮水印放在內容區右上角（`top 20`、`right 48`，舞台像素），不要把內容推到那裡。
按 `H` 時內容區右下角（`right 48`、`bottom 8`）會出現一顆頁碼（`05 / 09`，16px、`chrome` 底、不擋點擊）；`bleed` 的 demo 右下角在 H 模式會被它蓋住一小塊。

**字級參考**（舞台像素）：封面大標 112（較長的 96）、封面導言 30、署名 22、頁首步驟名 28（1920×1080 時，跟著 k 縮放）、
`points` 主文 26–28、內文與 `description` 24、`demo` 卡片主文 24–32、次要說明 19–22、程式碼 17–22（14 行以內 22）、
表格 22（`accent` 26）、標籤與 caption 16–18。

**最小 16。** 1280×720 的視窗下內容區是 0.67 倍，16 變成約 10.7；4:3 的 1024×768 是 0.53 倍，16 只剩約 8.5。上台前用投影機的解析度看一次。
