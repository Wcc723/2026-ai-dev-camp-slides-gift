# 視覺規則

五套主題共用一份 token 名冊：名稱登記在 `src/styles/theme.css`（`@theme static`），每一套的實際值在 `src/styles/themes/<id>.css`。
元件只寫 token 與下面的主題化 utility，換主題時自動換長相。**元件裡出現 hex 或 `rgb()` 就是錯的。**
主題怎麼套上去、怎麼新增一套，見 `theme-system.md`。

## 色票分組

| 分組 | token | 用途 |
| --- | --- | --- |
| 表面 | `ink` `ink-soft` `panel` `panel-lift` `chrome` | `ink` 舞台與頁面底色；`ink-soft` 下沉的表面（圖解節點、表單井）；`panel` 卡片與面板；`panel-lift` 浮起與 hover，只疊在 panel 上；`chrome` 頁首頁尾的底 |
| 線 | `line` `line-soft` | `line` 主要邊框（「輕鬆」主題是粗描邊的深墨色）；`line-soft` 次要分隔線、底紋。「開發者」的兩條線比亮色主題亮一截（對 panel 2.46:1、1.48:1），深底上的暗線投影時會先被環境光吃掉 |
| 外框 | `letterbox` | 五套主題都跟 `ink` 同值。版面上目前沒有元件直接用它：內容區旁邊露出來的是外層的 `bg-stage`。token 保留給想單獨調整舞台外框的情境 |
| 前景 | `paper` `muted` `faint` `on-accent` | 文字的三個層級，外加實心強調色塊上的字 |
| 強調 | `acid` `coral` `teal` `blue` | `acid` 主強調（當前步驟、CTA、頁碼、kicker）；`coral` 對比強調（問題、舊做法、警示）；`teal` 正向（成功、資料流、連線）；`blue` 資訊（說明、表格連結） |
| 延伸 | `lime` `sky` `violet` `amber` `danger` | `lime` 執行、命令、輸出；`sky` 型別、選擇器；`violet` 類別、元件、後端角色；`amber` 過渡、等待中；`danger` 錯誤、破壞性操作 |
| 第二強調 | `highlight` | **只當填色**：螢光筆、頁首細條、選取色、已經過去的階段。永遠不當文字色 |
| 素材底板 | `asset-plate` | SVG 素材底下那塊底板，五套主題都是深色 |
| 程式碼 | `code-bg` `code-hl` `code-text` `code-comment` `code-punct` `code-keyword` `code-string` `code-function` `code-number` `code-attr` `code-class` `code-selector` | 程式碼井、高亮列與語法色。`codeTheme.ts` 的每一個顏色都是 `var(--color-code-*)` |
| 語意 | `ok` `warn` `error` `info` | 狀態優先。分別是 `teal` `amber` `danger` `blue` 的 `var()` 別名 |
| 角色 | `role-user` `role-client` `role-server` `role-data` | 前後端與資料流圖解共用。分別指向 `coral` `blue` `violet` `teal`。後端不用 `acid`：「專業」的 acid 跟 blue 色相幾乎一樣 |
| 語言 | `lang-html` `lang-css` `lang-javascript` `lang-typescript` `lang-jsx` `lang-tsx` | CodeTabs 的標籤點（另外十二種語言的點直接用強調色） |
| 素材色票 | `icon-base` `icon-plate` `icon-coral` `icon-lime` `icon-teal` | 12 個 SVG 素材檔案裡實際的顏色，五套主題共用。**僅供對照，不要拿去改素材** |

字體 `font-sans`（內文）、`font-display`（標題與數字）、`font-mono`（程式碼與 token 名稱），圓角 `rounded-sm` 到 `rounded-3xl`，都由主題決定。

### 強調色的名字是角色，不是色相

`acid` 在每一套主題都是「主強調」，但色相各不相同。選色看用途，不要照名字猜：

| 主題 | `acid` | `highlight` | 要注意的地方 |
| --- | --- | --- | --- |
| `evolve` 進化 | 靛紫 | 淡青 | |
| `pro` 專業 | 海軍藍 | 金色 | acid 跟 blue 色相差不到 2°，只靠明度分開。要分兩種角色用 `role-*` |
| `casual` 輕鬆 | 葡萄紫 | 陽光黃 | `line` 是深墨粗描邊；邊框 3px |
| `dev` 開發者 | 終端機綠 | 深綠 | 唯一的深色主題：`on-accent` 是深色字、`highlight` 是深色填色、`paper` 是淺色；`line` 刻意調亮，框線仍是 1px；整套不使用連字 |
| `paper` 紙本 | 品紅 | 米黃 | `lime` 是松綠；沒有陰影 |

寫死「白色字」「黃色底」在 `dev` 下會消失或刺眼；只寫 token 就不會出事。

### 語意優先

有語意 token 就用語意 token。「這是錯誤狀態」寫 `text-error`，不要寫 `text-coral`；「這是後端」寫 `var(--color-role-server)`，不要寫 `var(--color-acid)`。

### 一頁最多兩個強調色

超過兩個，重點就沒有重點了。需要更多可辨識色時（例如四個角色的流程圖）才動用延伸色。

## 主題化 utility

顏色以外的主題差異（邊框粗細、陰影、底紋、頁首細條、按鈕手感）都收在 `src/styles/index.css` 的這幾個 utility 裡。
元件寫 `border-frame border-line elevate` 就好，不必知道現在是哪一套。

| utility | 做什麼 | 主題差異 |
| --- | --- | --- |
| `border-frame` | 邊框寬度 `var(--frame-width)`，顏色另外給（`border-line`） | 多數 1px，「輕鬆」3px |
| `elevate-sm` `elevate` `elevate-lg` `elevate-menu` | 浮起陰影的三階與選單用的陰影 | 「輕鬆」硬邊位移、「紙本」沒有（選單除外）、「開發者」深黑陰影（`elevate-sm` 沒有） |
| `tint-<color>` | **不透明**的淡色底：該色 14% 混進 `panel`。寫法 `tint-acid`、`tint-teal`… | 取代 `bg-acid/14` |
| `pressable` | 可以按的東西：平常、hover、按下三態的陰影與位移（`--press-*`） | 「輕鬆」硬邊陰影、「進化」浮起、「專業」浮 1px、「紙本」與「開發者」不浮起、按下沉 1px |
| `marker` | 螢光筆：`highlight` 只畫在字的下半部，換行時每一行各自一段 | |
| `bg-stage` | 舞台底：`ink` 加主題的底紋 | 「進化」淡方格、「輕鬆」點陣、「開發者」淡格線、「專業」與「紙本」沒有 |
| `chrome-stripe` | 頁首頂端的細條 | 高度與漸層由主題決定，「紙本」是 0 |
| `kicker-prefix` `label-prefix` | 在 `::before` 加主題的前綴字 | kicker：「開發者」`$ `、「輕鬆」`★ `；簡報名稱：「開發者」`~/` |

另外還有兩組一般 class（寫在 `@layer components`，不能加 `hover:` 這類變體）：

- 翻頁的 `slide-enter`（`SlideTemplate` 已經掛好；「輕鬆」會彈一下、「開發者」只淡入）與游標閃爍 `caret-blink`
- demo-kit 用的動畫：`animate-bounce-in` `animate-stamp-pop` `animate-float` `animate-float-slow` `animate-reveal-hint`
  `animate-strike-draw` `animate-value-drop` `animate-cover-lift`。基準狀態就是終點（`cover-lift` 例外，終點是看不見），
  用 `style={{ animationDelay: '300ms' }}` 錯開，要重播就換 key

全部都列在 `index.css` 最下面的 reduced-motion 清單裡。**新增 keyframes 一律要加進那份清單。**
Tailwind 內建的 `animate-spin` `animate-pulse` 這類不在清單裡，要用就寫 `motion-safe:animate-pulse`。

使用上的三個陷阱：

- `pressable` 會設 `box-shadow` 與 `transform`：同一個元素不要再掛 `elevate-*`（陰影誰贏看 CSS 順序），也不要掛 `animate-float` 這類用 transform 的動畫，要的話包一層
- 「輕鬆」的硬邊陰影往右下伸 3～10px，放在 `overflow-auto` / `overflow-hidden` 的容器裡會被裁掉：捲動清單裡的卡片不要加 `elevate`，或容器留 `pr-2 pb-2`；貼邊的按鈕離邊留 6px 以上
- 半透明的 `bg-x/NN` 只留給純裝飾（視窗的三顆圓點、假文字線）；要承載內容的淡色底一律 `tint-*`

## 淡色底與語意

### 用 `tint-*`，不要用 `bg-x/14`

半透明的底會透出舞台底紋，疊在不同表面上顏色也不一樣；而 `scripts/check-themes.mjs` 驗算的正是「強調色 14% 混進 panel」，
所以只有 `tint-*` 能保證上面壓 `paper`、`muted` 一定過。邊框的 `border-x/55` 可以照用。

### 低透明度與淡色填色不得單獨承擔語意

淡色底只有 1.2:1 上下。投影機做不出黑、教室環境光又會把黑階整個抬高，後排看到的就是一片白；深色的「開發者」主題下淡色底會更暗。
**只要一塊填色是在表達「這一項不一樣」，就必須再配一個不靠淡色的訊號**：

- 不透明的 6px 左粗條：`border-l-[6px] border-l-acid`（`points` 卡片、`CodeBlock` 的 `highlightLines` 都是這樣）
- 實心 Badge 或 StatusMark（demo-kit）
- ✓ ✕ 這類符號，或直接寫一個字

反過來也成立：不要為了搶存在感把淡色底一路加深，加深之後壓在上面的文字與語法色會掉出 4.5:1。

### 素材與封面圖要墊 `bg-asset-plate`

12 個 SVG 素材是奶白線稿（`icon-base`）配深色填色（`icon-plate`），為深底畫的，而且是用 `<img src>` 載入、CSS 構不到，檔案一個位元都沒改。
做法是**在素材底下墊一塊 `bg-asset-plate` 的深色底板**：`title` 版型的 560×560 封面畫框（素材 360px）、`assets` 版型的 176px 內層底板都是（卡片本身仍是 `bg-panel`，說明文字留在面板上）。

- **不要用 `bg-paper`。** 以前的單一主題裡 `paper` 剛好是深色文字色，所以拿它當底板；但在 `dev` 主題 `paper` 是淺色，
  底板會變亮、素材的奶白輪廓線整條消失。`asset-plate` 是專門為這件事開的 token，五套主題都是深色
- **不要把底板換成 `bg-panel`。** 亮色主題下素材不會「消失」而是「反轉」：輪廓線對面板只剩約 1.1:1 整條不見，
  內部的深色填色反而變成高對比的剪影。改了不會有錯誤訊息，稽核也不會擋

### `@theme static` 是必要的

Tailwind v4 預設**只輸出有被 utility 用到的變數**。本專案的 token 還會被 SVG 以 `var(--color-*)` 引用、被色票頁 `getComputedStyle` 即時讀取，
所以 `theme.css` 必須用 `@theme static`，否則 `ok` / `warn` / `info` / `role-*` 這些沒有對應 class 的變數不會出現在產出的 CSS 裡（swatch 變透明、`getPropertyValue` 回傳空字串）。

語意、角色、語言這 14 個別名還在 `index.css` 的 base 層對 `:root, [data-theme]` 再宣告一次：`var()` 是在宣告它的元素上求值的，
少了那一段，首頁那種「巢狀的主題預覽卡」會拿到外層主題的 `ok`、`role-*`。

## 對比度

### 每套主題由 `pnpm check:themes` 驗算

不再有「一組」對比數字：每一套主題的值不同，數字以 `scripts/check-themes.mjs` 的輸出為準（`pnpm check:themes --table` 印出每一組的實際值）。
它對每一套主題驗下面這些配對（門檻 4.5:1，標註的是 3:1）：

| 配對 | 用在哪 |
| --- | --- |
| `paper` `muted` `faint` 壓在 `ink` `ink-soft` `panel` `panel-lift` `chrome` | 全站文字 |
| 九支強調色當文字，壓在 `ink` `ink-soft` `panel` `panel-lift` | points 號碼、連結、kicker |
| `on-accent` 壓在九支強調色的實心底 | 下一步按鈕、選取中的膠囊 |
| `paper` `muted` 壓在 `tint-<強調色>` | 淡色卡片裡的主文與說明 |
| 強調色壓在自己的 `tint-*` 上（3:1） | 卡片裡 26–30px 的大號碼 |
| `acid` 壓在 `chrome`（3:1） | 頁首的大頁碼 |
| `paper` `muted` 壓在 `highlight` | 螢光筆、highlight 填色上的字 |
| `code-*` 語法色與 `faint` 行號壓在 `code-bg` `code-hl` | 程式碼 |

另外印出不算硬規則、但要知道的：`line`、`line-soft` 對 `panel` 的可見度，以及 `acid` 跟 `blue` 的色相差。
目前的值：進化、專業約 1.6:1 與 1.3:1，紙本 1.9:1 與 1.5:1，「開發者」2.46:1 與 1.48:1（「輕鬆」的 `line` 是深墨描邊）。
深色主題的線要比亮色主題亮：調 `dev` 或新增深色主題時，不要把 `line` 壓回 2:1 以下。

### 安全組合

照下面寫，五套主題都過：

- `text-paper` `text-muted` `text-faint` 壓在 `bg-ink` `bg-ink-soft` `bg-panel` `bg-panel-lift` `bg-chrome`
- 強調色當文字（`text-acid`…）壓在 `bg-ink` `bg-ink-soft` `bg-panel` `bg-panel-lift`
- `text-on-accent` 壓在實心強調色（`bg-acid`…）
- `text-paper` `text-muted` 壓在 `tint-*`
- `text-paper` `text-muted` 壓在 `bg-highlight`
- 語法色壓在 `bg-code-bg` / `bg-code-hl`

**沒有驗、不要這樣寫**：

- `faint` 或小字的強調色壓在 `tint-*` 上（大號碼可以）
- 任何字用 `text-highlight`
- 小字的強調色壓在 `bg-chrome` 上（只驗了 acid 大字）
- 字壓在 `bg-asset-plate` 上
- `line` / `line-soft` 當文字色（那是邊框色）

強調色字壓在 `bg-code-bg` 上：`check-themes` 沒有算這一組（目前五套實測都過），用了就靠稽核把關。

### 其他

- 投影機與直播壓縮會再吃掉一些對比，**不要為了「淡一點比較好看」去降低 `muted` / `faint` 的對比**，要守的是對比值本身
- 程式碼註解是教學時最常唸的內容，`code-comment` 不能再壓淡
- 新增顏色組合後跑 `scripts/audit-slides.js`，五套主題都要跑。它會連 SVG 的 `fill` 一起驗，而且 SVG 文字是跟它底下的 SVG 色塊比對

## 字級

見 `layouts.md` 的尺寸預算。主文 24–32、說明 19–22、**標籤最小 16**（舞台像素）。

## 等寬字不使用連字

JetBrains Mono（進化、輕鬆、開發者的程式碼字型）預設會把 `=>` 畫成 ⇒、`!==` 畫成 ≢、`->` 畫成 →、`>=` 畫成 ≥，學員照著投影抄程式碼會抄錯。
`src/styles/index.css` 的 base 層對 `code` `kbd` `pre` `samp` `.font-mono` 關掉連字（`font-variant-ligatures: none` 加 `font-feature-settings: 'liga' 0, 'calt' 0`），
而且要寫在 Tailwind preflight 之後，才蓋得過 preflight 在這幾個標籤上設的 `normal`。
「開發者」的標題、頁碼、頁首也是等寬字，所以 `[data-theme='dev']` 整套關掉，往下繼承到 SVG 圖解的文字。`html` 版型的 iframe 照抄外層的設定。
SVG 裡的等寬字用 `className="font-mono"`，不要寫 `fontFamily="var(--font-mono)"` 屬性或 style：全域規則只抓 `.font-mono`，寫成屬性的話，進化、專業、輕鬆、紙本主題的 `--`、`=>` 會變成連字（開發者主題整套關掉，所以看不出來）。

元件與簡報**不用再自己包一層** `font-variant-ligatures: none`；用 `font-mono` 或 `<code>` 就好。

## SVG 圖解慣例

```tsx
export function MyDiagram() {
  return (
    <svg width={820} height={560} viewBox="0 0 820 560" role="img">
      <title>一句話描述這張圖在說什麼</title>
      <rect x={40} y={100} width={200} height={120} rx={12}
            fill="var(--color-ink-soft)" stroke="var(--color-role-client)" strokeWidth={2} />
      <text x={140} y={165} textAnchor="middle"
            fill="var(--color-role-client)" fontSize={24} fontWeight={600}>前端網頁</text>
    </svg>
  );
}
```

規則：

1. **不畫背景矩形**：讓面板的 `bg-panel` 透出來。畫了背景就等於把圖解跟某一套主題綁死
2. **顏色一律 `var(--color-*)`**：換主題時圖解自動跟著換。demo-kit 的 `toneVar('teal')` 回傳的就是 `var(--color-teal)`
3. **viewBox 820×560**：放進 `split` 單欄剛好；滿版圖解可用 900×480
4. **文字最小 16**（viewBox 座標，縮放後的舞台像素也不要低於 16），一定要有 `<title>`
5. **節點用 `fill="var(--color-ink-soft)"`（或 `panel`）+ 彩色 stroke**，字用強調色或 `paper` / `muted`。
   要整塊填實心強調色時，上面的字只能用 `var(--color-on-accent)`；填 `highlight` 時只能用 `paper` / `muted`。
   稽核會拿 SVG 文字跟它底下的色塊比對，寫錯會被抓
6. 去程用 `coral` 實線、回程用 `teal` 虛線，是既有的流向慣例（樣式本身也是訊號，不只靠顏色）
7. 重複的節點、箭頭抽成同檔案內的小元件（見 `src/showcase/版型示範/diagrams.tsx` 的 `Node` / `Arrow`）
8. 換到 `dev` 看一次：`ink-soft` 節點在深色主題是深色，字要用 token 才會自動翻成淺色

`marker` 的 `id` 在同一頁可能碰撞，用有意義的前綴（`flow-req`、`flow-res`）。
需要畫在 HTML 上的箭頭（疊在 demo 畫布上），用 demo-kit 的 `ArrowLayer` 與路徑產生器，見 `demo-kit.md`。
