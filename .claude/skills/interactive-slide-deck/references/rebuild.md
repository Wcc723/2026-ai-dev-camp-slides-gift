# 系統架構與已知陷阱

給「要從零重建這套系統」或「要改動核心版型、舞台、主題、共用元件」的人。日常新增或修改簡報用不到這份。

## 架構

```
src/
├── themes/index.ts             # 五套主題的名冊、DEFAULT_THEME、ThemeContext、useActiveTheme、useDocumentTheme
├── themes/fonts.ts             # 五套主題的 Google Fonts（主頁面與 html 版型的 iframe 共用一條網址）
├── styles/theme.css            # token 名冊（@theme static）＋預設主題「進化」的值
├── styles/themes/<id>.css      # 每一套主題的實際值，掛在 [data-theme='<id>']
├── styles/index.css            # 入口：@import 全部主題、別名重算、主題化 utility、翻頁與 demo-kit 動畫
├── stage/Stage.tsx             # 等比縮放的舞台（內容區 1920×920，按 H 時 1920×1080）
├── types/slide.ts              # SlideBody / Step / CodeLanguage 型別 = 版型的合約
├── template/SlideTemplate.tsx  # 套主題、鍵盤、網址同步、頁首頁尾的倍率（useChromeScale）、H 模式頁碼、黑幕、DeckStepsContext
├── components/
│   ├── SlideBodyView.tsx       # 依 SlideBody.kind 分派，split 遞迴
│   ├── CodeBlock / CodeTabs / codeTheme   # 語法色全部是 var(--color-code-*)
│   ├── Asset.tsx
│   ├── SlideHeader / NavigationControls（CSS zoom 縮放）/ MenuButton（本份簡報目錄、切換主題、簡報清單）
│   ├── Watermark.tsx           # 對外版的浮水印（內容區右上角）
│   ├── DeckError.tsx           # 一份簡報載入失敗時的錯誤頁
│   └── demo-kit/               # 互動投影片的共用零件
├── assets/manifest.ts + svg/   # 型別化素材目錄
├── data/courses.ts             # 首頁與選單清單
├── pages/Home.tsx              # 首頁：我的簡報、五套主題（卡片開啟該主題的範本）、參考範本、系列
├── router.tsx                  # deck()：用到才載入的路由
├── showcase/版型示範/           # 九種版型各一頁（11 頁）
├── showcase/互動範例/           # 互動元件範例集（30 頁）
├── showcase/主題範本/<主題>-<名稱>/  # 五份主題範本
└── decks/<名稱>/               # pnpm new-deck 建立的簡報（一開始不存在）
scripts/
├── check-themes.mjs            # pnpm check:themes
├── new-deck.mjs                # pnpm new-deck
└── guard-deploy.mjs            # 原始儲存庫不准部署的防呆
```

資料流：`slides.ts`（`steps`、`slideTheme`）→ `index.tsx` → `SlideTemplate`（決定主題、管步驟狀態）→ `SlideBodyView`（管版型）→ 各版型元件與 demo。

版面：`SlideTemplate` 是一個 `fixed inset-0` 的 flex 直欄，`bg-stage` 鋪底：

```
<SlideHeader>            h-[84px]，滿版，style={{ zoom: k }}
<div min-h-0 flex-1>
  <Stage 1920×920>       等比縮放、置中；main 是 px-12 py-9（bleed 時沒有）
<NavigationControls>     h-[76px]，滿版，style={{ zoom: k }}
```

k 是 `useChromeScale()`：`clamp(0.66, min(innerWidth / 1920, innerHeight / 1080), 1.5)`，聽 `window` 的 `resize`。
頁首頁尾的 class 全部照 1920×1080 時的像素寫，由 zoom 一起縮放。`HEADER_HEIGHT`、`FOOTER_HEIGHT` 是 1920×1080 時的高度。

## 重建順序

1. `styles/theme.css`、`styles/themes/*.css`、`styles/index.css`（token 先定，後面全部依賴它），接著寫 `scripts/check-themes.mjs` 驗它
2. `themes/index.ts`、`themes/fonts.ts`
3. `types/slide.ts`（型別即合約）
4. `stage/Stage.tsx`
5. `components/`：codeTheme → CodeBlock → CodeTabs → Asset → SlideBodyView → SlideHeader / NavigationControls / MenuButton → Watermark → DeckError
6. `template/SlideTemplate.tsx`
7. `components/demo-kit/`
8. `showcase/版型示範/`（九種版型各一頁，同時當測試案例），再來是互動範例與主題範本
9. `pages/Home.tsx` + `router.tsx` + `data/courses.ts`，最後 `scripts/new-deck.mjs`
10. `scripts/audit-slides.js` 五套主題逐頁驗收，互動頁點過按鈕再量

---

## 已知陷阱

每一條都是實際踩過的。

### 1. 固定舞台的置中：不能直接把 1920px 的元素丟進 grid

```tsx
// ✗ 錯：grid 軌道會被撐成 max-content（1920px），置中失效，內容往右溢出
<div className="grid place-items-center overflow-hidden">
  <div style={{ width: 1920, height: 920, transform: `scale(${scale})` }}>

// ✓ 對：外層用「縮放後」的尺寸讓置中正常，內層才是真正的舞台
<div ref={boxRef} className="grid size-full place-items-center overflow-hidden">
  <div className="relative" style={{ width: width * scale, height: height * scale }}>
    <div className="absolute top-0 left-0"
         style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
```

`scale = Math.min(box.clientWidth / width, box.clientHeight / height)`，`box` 是父層（flex 欄裡 `min-h-0 flex-1` 的那一格），用 `ResizeObserver` 量，
不是 `window` 的 `resize`：頁首頁尾收起來時父層變大，視窗大小卻沒變。

### 2. 頁首頁尾：放在舞台裡會很難看，固定像素又會吃掉小視窗

走過三個版本：

1. **放在 1920×1080 的舞台裡一起縮放**：視窗比 16:9 寬或窄時，導覽列跟著整張舞台縮小、置中，兩旁或上下空出一截，不像一個貼齊視窗的 App。
2. **搬出舞台、固定 84／76 的 CSS 像素**：滿版了，但 1280×720 時頁首頁尾吃掉 22% 的高度，內容區只剩 0.61 倍，頁首的字還比內容主文大一倍。
3. **現在：搬出舞台、跟著視窗等比縮放**。`useChromeScale` 算出 k（跟「整張 1920×1080 塞進視窗」的倍率一樣，夾在 0.66–1.5），
   頁首頁尾用 CSS `zoom` 套上去。16:9 的視窗下整個畫面就是一張等比縮放的 1920×1080；比例不對時頁首頁尾照樣滿版，只有內容區置中。

為什麼用 `zoom` 不用 `transform: scale`：zoom 會重新排版，字是用縮放後的字級重畫的，一樣銳利；而且元素佔的空間也跟著變，flex 欄裡的內容區自動拿到剩下的高度。
transform 只是點陣放大，元素佔的空間還是原本的大小。

下限 0.66：再小，頁尾的按鈕與進度條就點不到；4:3 的投影機停在下限，頁首不會比內容搶戲。上限 1.5：再大就像一條粗工具列。
課程選單的下拉面板在頁首裡面，會跟著 zoom 一起縮；它用 `zoom: 1/k` 抵銷回來，小視窗下選單的字不會小到看不清，`max-height` 也要用 `84 × k` 算。

浮水印與 H 模式的頁碼放在內容區的舞台裡，座標是舞台像素。

### 3. Tailwind v4 會 tree-shake `@theme` 變數

預設只輸出「有被 utility 用到」的變數。本專案的 token 還會被 SVG 以 `var(--color-*)` 引用、被色票頁 `getComputedStyle` 讀取，這些用法 Tailwind 掃不到。

**必須用 `@theme static`**，否則 `ok` / `warn` / `info` / `role-*` 這類沒有對應 class 的變數根本不會進 CSS。現象是 swatch 變透明、`getPropertyValue()` 回傳空字串，但不會有任何錯誤訊息。

### 4. `var()` 別名在巢狀主題裡會拿到外層的值

`--color-ok: var(--color-teal)` 是在**宣告它的那個元素**上算好、再把結果往下繼承的。`@theme` 只宣告在 `:root`，
所以首頁那種「深色頁面裡放一張淺色主題卡」的巢狀預覽，卡片裡的 `ok`、`role-*` 會是外層主題的顏色。
解法是 `index.css` 的 base 層在 `:root, [data-theme]` 上把 14 個別名再宣告一次。主題檔裡不要再寫這些別名。

### 5. 主題只掛在簡報外層，捲軸與 overscroll 會露出別的顏色

`data-theme` 只掛在簡報的外層 div 時，body 底色、捲軸、往下拉露出來的地方還是預設主題，深色主題特別明顯。
`useDocumentTheme` 同時掛到 `<html>`，離開頁面時還原成預設主題（回首頁不會殘留上一份的深色）。
外層 div 也要留著：它在同一次 render 就生效，不會閃。

`index.html` 另外有三處寫死預設主題的底色（`color-scheme`、`theme-color`、`html { background }`），用來避免載入時閃白。
它們在 React 與 Tailwind 之外，換預設主題時最容易漏；用其他主題的簡報載入時仍會先閃這個顏色一瞬間。

### 6. 半透明填色在不同主題、不同底紋上不一致

`bg-acid/14` 會透出舞台底紋，疊在 `panel` 與 `ink` 上顏色也不一樣，`check-themes` 算的數字跟實際畫面對不上。
改成 `tint-*`：`color-mix(in srgb, <色> 14%, var(--color-panel))` 的不透明底，驗算與實際一致。

### 7. 素材底板寫成 `bg-paper`，換到深色主題就消失

單一主題時期 `paper`（文字色）剛好是深色，就拿它當素材底板。五套主題之後 `dev` 的 `paper` 是淺色，底板變亮、奶白輪廓線整條不見。
開一個專用的 `asset-plate` token，五套主題都給深色。教訓：**token 的名字代表角色**，不要因為「它剛好是那個顏色」就借來用。

### 8. 不要用 JS 動畫函式庫做翻頁

原本用 `AnimatePresence mode="wait"`，踩到兩個問題：

- **內容不掛載**：分頁在背景時 rAF 被節流，退場動畫永遠跑不完；`mode="wait"` 會等退場結束才掛載新內容，結果頁首已經換到第 3 頁、內容還停在第 1 頁
- **多餘延遲**：每次翻頁要多等一次退場時間

改成 CSS：

```css
.slide-enter { animation: slide-enter 200ms ease-out; }
```

**關鍵是不設 `animation-fill-mode`**：元素的基準狀態就是可見的，動畫只是加分。動畫被停用、被節流、或根本沒跑，內容一樣看得到。這對直播與授課工具是必要的安全性。
主題的變化（「輕鬆」彈一下、「開發者」只淡入）用 `[data-theme='casual'] .slide-enter` 覆寫，一樣列進 reduced-motion 清單。

demo-kit 的動畫沿用同一個原則：`animate-*` 用 `backwards`（基準狀態就是終點），hook 在減少動態效果時一開始就停在最後一格。
順帶把 framer-motion 移除了，bundle 從 176KB gzip 降到 138KB（當時的數字）。

### 9. iframe 會吃掉鍵盤，也讀不到外層的 CSS 變數

`html` 版型用 sandbox iframe。使用者一旦點過 iframe，焦點就落在 iframe 裡，父層的 `keydown` 監聽收不到任何東西，講到一半鍵盤翻頁突然失效。
解法：srcDoc 內注入一段轉發程式，把翻頁鍵 `postMessage` 回父層；`SlideTemplate` 監聽 `message` 事件，走跟 `keydown` 同一套處理函式。轉發時要排除 `input` / `textarea` / `select` / `contentEditable`，並在 iframe 內 `preventDefault()`。

iframe 也讀不到外層的 `--color-*`。`SlideBodyView` 在 layout effect 裡用 `getComputedStyle` 讀目前主題的值（`IFRAME_TOKENS`、字體、三個圓角），
寫成 `--acid` 這種短名字塞進 srcDoc；讀到之前不渲染 iframe（避免先閃一次預設主題），換主題時用 `key` 重新掛載。

### 10. 打字不能翻頁

範例裡有輸入框，空白鍵與方向鍵必須交還給範例。`SlideTemplate` 的 `keydown` 處理一開始就檢查 `event.target` 是不是 `INPUT` / `TEXTAREA` / `SELECT` / `contentEditable`。

### 11. 簡報筆連按兩下只走一步

`setSearchParams` 的函式形式拿到的是這一次 render 的參數，不是最新的網址：連按兩下時第二下會算出同一頁。
`SlideTemplate` 用一個 `indexRef` 記住最新的步驟，翻頁一律從它往前後推。函式形式仍然要用，才能保留 `?theme=` 這類其他參數。

### 12. 截圖驗證會騙人，量測不會

用瀏覽器自動化截圖驗版面時，在 DPR 2.2 的螢幕上截圖會被裁切與非等比縮放，看起來像是「內容溢出到畫面外」，實際上完全沒有。而且截圖有時是上一幀的快取。

**驗版面一律用 DOM 量測**：

```js
document.querySelector('header').getBoundingClientRect()   // 左右邊距應該相等
document.documentElement.scrollWidth === innerWidth        // 沒有水平溢出
```

另外分頁在背景時 CSS 時間軸是暫停的，`.slide-enter` 會停在 opacity 0。要截圖前先強制完成動畫：

```js
document.querySelectorAll('*').forEach(e =>
  e.getAnimations().forEach(a => { try { a.finish() } catch {} }));
```

（`try/catch` 是必要的，頁面上可能有無限動畫，`finish()` 會丟 `InvalidStateError`。）

### 13. 稽核腳本的量尺也會歪

`scripts/audit-slides.js` 踩過三次：

- **底色寫死**：寫死深色值的話，換成亮色主題之後「沒有不透明祖先」的元素會被拿錯的底去比，淺色文字反而判成通過。現在每次量測都重讀 `--color-ink`
- **用正規表示式抓顏色數字**：`tint-*` 的 computed 值是 `color(srgb 0.91 0.9 0.98)` 或 `oklab(…)`，照 rgb 解讀會把淺色底當成近黑，整頁誤報。現在交給 canvas 畫一個像素再讀回來
- **白屏判成通過**：某個模組壞掉時整頁是空的，空白頁沒有溢出也沒有對比問題。現在會先檢查 `main` 有沒有內容、頁首有沒有標題

它仍然只讀 `background-color`：`marker`、漸層、點陣圖上的字量不到，要看截圖。

### 14. 所有簡報靜態 import，一份壞掉整個網站白屏

改成 `router.tsx` 的 `deck()`：每份簡報是 `lazy` 路由並各自有 `errorElement: <DeckError />`。
一份簡報壞掉（import 名稱打錯、存檔存到一半）只有它自己的網址顯示錯誤頁，首頁與其他簡報照常；每份簡報也各自打包成一個檔。
認不得的網址用 `path: '*'` 導回首頁，不讓 react-router 的開發者錯誤畫面端到台下。

### 15. Tailwind 不吃拼接的 class

`bg-${tone}` 不會產生任何 CSS，畫面上沒有顏色、也不會報錯。依 prop 換色一律查表（`SlideBodyView` 的 `accentText` 等、demo-kit 的 `tones.ts`），表裡寫完整的 class 名稱。

### 16. 「輕鬆」的硬邊陰影會被裁掉

`elevate`、`pressable` 在「輕鬆」是往右下位移的實心陰影（3～10px）。放在 `overflow-auto` / `overflow-hidden` 的容器裡會被裁成半截，稽核量不到。
捲動清單裡的卡片不加 `elevate`，或容器留 `pr-2 pb-2`；`pressable` 不要跟 `elevate-*` 或用 transform 的動畫放在同一個元素。

### 17. prism-react-renderer 的語言集合

它內建的語言比專案開放的多，`CodeLanguage` 開放 18 種：`html` `css` `javascript` `typescript` `jsx` `tsx` `json` `markdown` `yaml` `python` `c` `cpp` `go` `rust` `sql` `kotlin` `swift` `bash`（Java 不在內建集合裡，借 `cpp`）。
`bash` 不在內建集合裡，不會報錯，以純文字顯示。要開放新語言：先確認 prism-react-renderer 有內建，再補 `CodeLanguage` 與 `CodeTabs.tsx` 的兩張表。

### 18. 內容高度是硬限制

內容區高度固定，多一行就被裁掉。已經內建兩個自動調節：

- `CodeBlock` 依行數調字級：≤ 14 行先用 22px 排一次，`pre` 的 `scrollWidth` 比 `clientWidth` 寬（放在窄欄裡）就退回 20px；15–16 行 20px、> 16 行 18px、> 22 行 17px。
  量的是舞台像素的版面寬度（不受縮放影響），字型載入完（`document.fonts.ready`）再量一次，免得拿備用字型的寬度判斷
- `PointsBody` 項目數 > 4 時自動切緊湊排版

超出這兩個機制就得拆頁。**不要靠捲軸**，簡報不該需要捲動。

### 19. `<script>` 字串與 ESLint

srcDoc 模板字面值裡寫 `<\/script>` 會被 `no-useless-escape` 擋。這個專案的 bundle 是外部 `.js` 檔，不會被內嵌進 HTML `<script>`，所以直接寫 `</script>` 是安全的。

### 20. 等寬字型的連字會讓學員抄錯程式碼

JetBrains Mono 預設把 `=>` 畫成 ⇒、`!==` 畫成 ≢、`->` 畫成 →、`>=` 畫成 ≥。投影上看起來很漂亮，學員照著抄就抄錯。
只寫 `font-variant-ligatures: none` 不夠：Tailwind preflight 在 `code` `kbd` `samp` `pre` 上設了 `font-feature-settings: normal`。
`index.css` 的 base 層在 preflight 之後對 `code` `kbd` `pre` `samp` `.font-mono` 兩個屬性都寫（`'liga' 0, 'calt' 0`）；
「開發者」的標題、頁碼也是等寬字，所以 `[data-theme='dev']` 整套關掉、往下繼承。`html` 版型的 iframe 讀外層的 computed 值，用 `--ligatures`、`--font-features` 抄進去。

### 21. 選單開著時，翻頁鍵要先關選單

課程選單蓋在投影上時，講者按簡報筆的下一頁，選單還開著、頁面卻翻走了，選單會一直擋在畫面上。
`MenuButton` 在選單開著時用 **capture 階段**監聽 `keydown`（比 `SlideTemplate` 的翻頁先收到）：`Esc` 關閉並把焦點還給選單鈕；
翻頁鍵 `stopPropagation` 加 `preventDefault`，只關選單不翻頁；焦點在選單裡的按鈕或連結上時 `Space` 照常按下它；`B` 收掉選單後交給簡報進黑幕。

### 22. 寫死頁碼的跳頁按鈕，學員一刪頁就跳錯

`useJumpTo(5)` 在學員刪掉第 3 頁之後會跳到原本的第 6 頁，不會報錯。改成寫頁的 `id`：`SlideTemplate` 用 `DeckStepsContext` 提供每一頁的 `id`，
`usePageOf(id)` 在渲染時換算成頁碼、`useJumpToStep(id)` 照 id 跳頁；那一頁被刪了 `usePageOf` 回傳 0，按鈕自己藏起來。
專業範本因此刪掉了原本對照頁碼的 `pages.ts`。

### 23. 範本的字寫在 JSX 裡，學員換題材會漏

學員換題材時改的是資料檔；寫死在 `demos.tsx`、`diagrams.tsx` 的按鈕字、單位、SVG 標籤、`aria-label` 會留著舊題材的字。
五份範本已經把畫面上的每一個字搬到 `slides.ts` 與資料檔，範例集的元件也收進 `TEXT`。驗證方法：把資料檔裡的中文全部換成另一個題材的詞，
每一頁點過每一顆按鈕，收集 `main` 的文字、`aria-label`、`title` 與 SVG 文字，剩下的舊題材字就是還寫死的地方。
目前只剩 demo-kit 內建的通用字（`CopyButton` 的「複製／已複製」、`FileTile` 的狀態字、重播鈕、`StatusMark` 念給螢幕閱讀器的字）。這些現在都有 prop 可以換（`labels`、`statusLabels`、`replayLabel`、`label`），範本要支援換字時在資料檔加常數、在 demos.tsx 接上即可。

---

## 設計取捨紀錄

| 決定 | 理由 |
| --- | --- |
| 內容區固定 1920×920 + scale，而非 RWD | 投影、直播、錄影、不同螢幕看到的排版完全一致；作者不必寫任何 RWD |
| 頁首頁尾滿版、用 CSS zoom 跟著視窗等比縮放（k 夾在 0.66–1.5） | 非 16:9 的視窗下導覽列仍然對齊視窗邊緣；16:9 下整個畫面等於一張等比縮放的 1920×1080；小視窗不會被固定高度的導覽列吃掉內容 |
| 頁內跳頁寫頁的 `id`，不寫頁碼 | 學員會刪頁、調頁序；頁碼在渲染時才換算，刪掉的目標頁按鈕自己藏起來 |
| 範本畫面上的字集中在 `slides.ts` 與一個資料檔 | 換題材只改兩個檔，不必讀懂元件；容量寫在資料旁邊 |
| `SlideBody` 用 discriminated union 而非 props 組合 | 版型是有限集合，union 讓 `SlideBodyView` 的 switch 具備窮盡性檢查 |
| `split` 遞迴而非提供 grid 版型 | 兩個積木就能拼出三欄、四宮格，型別與渲染都不用擴充 |
| 步驟狀態放在網址 `?s=N`，臨時主題放 `?theme=` | 直播中可以直接跳頁、可以把單頁連結貼給學員；不需要另外做狀態同步 |
| 五套主題共用一份 token 名冊，每套一個 CSS 檔 | 元件完全不知道主題存在；新增一套只要一個 CSS 檔加名冊一筆，`check-themes` 擋住漏 token 與對比不足 |
| 顏色以外的差異收進 utility（`border-frame`、`elevate`、`pressable`…） | 邊框粗細、陰影、按鈕手感也是主題的一部分；寫成 utility 才不會在元件裡出現 `theme.id === 'casual'` |
| 語法色是 token（`code-*`），`codeTheme` 只寫 `var()` | prism 產生 inline style，inline style 一樣讀得到 CSS 變數，五套主題共用一份 `codeTheme` |
| 素材保留多色、不 `currentColor` 化 | 素材是技術插畫，顏色帶語意（紅＝請求、綠＝回應），單色化會失去資訊；代價是素材底下一律墊 `bg-asset-plate`，素材檔案本身零修改 |
| 互動元件給「複製」而不是給「import」 | 範例集與範本之後會改、會刪；學員的簡報不該跟著壞。真正共用的部分抽成 demo-kit |
| 路由用到才載入 | 一份壞掉不拖垮全站；首頁不必下載全部簡報 |
