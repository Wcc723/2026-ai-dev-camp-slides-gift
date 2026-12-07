# 主題系統

給「要調整主題、新增第六套主題、或想知道主題怎麼套上去」的人。只是做簡報的話，元件寫 token 就好，不需要讀這份。
五套主題的個性與場合推薦（給學員選的那一面）在 deck-guide 的 `references/themes.md`。

## 檔案

| 檔案 | 放什麼 |
| --- | --- |
| `src/themes/index.ts` | 名冊：`ThemeId`、`themes`（名稱、英文名、長相、適合場合、`dark`）、`DEFAULT_THEME`、`ThemeContext`、`useActiveTheme()`、`useDocumentTheme()`、`isThemeId()`、`getTheme()` |
| `src/themes/fonts.ts` | 五套主題用到的 Google Fonts。只有一條網址：`main.tsx` 呼叫 `loadThemeFonts()` 載入一次，`html` 版型的 iframe 也插同一條 |
| `src/styles/theme.css` | token 名冊（`@theme static`，有登記才有 `bg-acid` 這些 utility），值是預設主題「進化」的 |
| `src/styles/themes/<id>.css` | 每一套主題的實際值，掛在 `[data-theme='<id>']`，放在 `@layer base` |
| `src/styles/index.css` | `@import` 五套主題、別名在每個 `[data-theme]` 上重算、主題化 utility、動畫、等寬字關掉連字、`dev` 的字體平滑與整套關掉連字、`casual` 與 `dev` 的翻頁動畫 |
| `scripts/check-themes.mjs` | `pnpm check:themes`：token 完整性、預設主題跟 `theme.css` 一致、對比 |

## 主題怎麼套上去

1. 簡報的 `slides.ts` 匯出 `slideTheme: ThemeId`，`index.tsx` 傳給 `<SlideTemplate theme={slideTheme} />`。沒傳就用 `DEFAULT_THEME`
2. `SlideTemplate` 先看網址的 `?theme=`（`isThemeId` 通過才算），沒有才用 `theme` prop。翻頁時用函式形式的 `setSearchParams` 保留這個參數
3. 決定好的主題同時掛在兩個地方：
   - 簡報外層的 `div[data-theme]`：同一次 render 就生效，不會閃
   - `<html data-theme>`（`useDocumentTheme`）：讓 body 底色、捲軸、overscroll 露出來的地方也跟著換；離開頁面時還原成預設主題
4. `ThemeContext.Provider` 把主題 id 往下傳，元件用 `useActiveTheme()` 讀到 `ThemeMeta`

課程選單的「切換主題（預覽）」（`MenuButton.tsx` 的 `ThemeSwitcher`）改的是網址的 `?theme=`，不是程式碼；有覆寫時多一顆「還原成這份簡報的主題」。
首頁的五張主題卡各自掛 `data-theme`，裡面的迷你投影片就是那一套的 token，不是截圖。卡片下半部是該主題的範本簡報（`courses.ts` 的 `getThemeStarter`，找 `series: THEME_STARTER_SERIES` 且 `theme` 相同的那一筆），點整張卡就開啟它；首頁不另外列一次範本。
`DeckError`（簡報載入失敗的錯誤頁）固定用預設主題。

### 元件裡要知道目前主題

```tsx
import { useActiveTheme } from '../../themes';

const theme = useActiveTheme();   // { id, name, en, look, fitFor, dark }
```

一般不需要：顏色、邊框、陰影、底紋都交給 token 與 utility。真正用到的地方只有：
`html` 版型決定 iframe 的 `color-scheme`（`theme.dark`）、切換主題的 UI 標出目前這一套、〈版型示範〉的主題對照頁。
**不要用它來分支樣式**（`theme.id === 'dev' ? 'text-white' : …`），那等於繞過 token，第六套主題加進來就壞。

## 每一套主題都必須宣告的值

`check-themes.mjs` 會逐條檢查，少一個就不合格（漏掉的值會靜靜繼承到別套主題，Tailwind 與 TypeScript 都不會發現）：

- `color-scheme`
- 顏色（全部 `#rrggbb`）：`ink` `ink-soft` `panel` `panel-lift` `line` `line-soft` `letterbox` `chrome`、
  `paper` `muted` `faint` `on-accent`、`acid` `coral` `teal` `blue` `lime` `sky` `violet` `amber` `danger`、
  `highlight` `asset-plate`、`code-bg` `code-hl` `code-text` `code-comment` `code-punct` `code-keyword` `code-string` `code-function` `code-number` `code-attr` `code-class` `code-selector`
- 字體：`--font-sans` `--font-display` `--font-mono`
- 圓角：`--radius-sm` `--radius-md` `--radius-lg` `--radius-xl` `--radius-2xl` `--radius-3xl`
- 邊框與陰影：`--frame-width` `--elevate-sm` `--elevate` `--elevate-lg` `--elevate-menu`
- 按鈕手感：`--press-shadow` `--press-shadow-hover` `--press-shadow-active` `--press-lift` `--press-sink`
- 底紋與頁首：`--stage-pattern` `--stage-pattern-size` `--chrome-stripe` `--chrome-stripe-height` `--kicker-prefix` `--label-prefix`

不需要的效果也要宣告，給「沒有」的值：陰影 `0 0 0 0 transparent`、底紋 `none`、細條高度 `0px`、前綴 `""`。

語意、角色、語言這 14 個別名（`ok` `role-*` `lang-*`）**不要**寫在主題檔裡，它們在 `index.css` 統一指向強調色。

## `pnpm check:themes`

```bash
pnpm check:themes             # 五套全部
pnpm check:themes dev         # 只看一套
pnpm check:themes --table     # 另外印出每一組配對的實際數值
```

它會讀 `src/styles/themes/` 底下所有 `.css`（檔名就是主題 id），檢查：

1. 上一節的值全部宣告了
2. `evolve` 的值跟 `theme.css` 的 `@theme` 一字不差（Tailwind 只認那一份，兩邊不一致時「沒掛上 data-theme」的地方會用錯值）
3. 對比：文字三層對五種表面、強調色當文字、`on-accent` 對實心強調色、`paper` `muted` 對 14% 的淡色底、強調色大字對自己的淡色底、
   `acid` 對 `chrome`、`paper` `muted` 對 `highlight`、語法色與行號對 `code-bg` `code-hl`（完整清單見 `visual-rules.md`）

有任何一項不合格就 exit 1。**改任何一套主題的色值之後都要跑**，沒過就調色值，不要調規則。
它只驗 token 本身，元件用錯組合（例如把 `faint` 壓在 `tint-*` 上）要靠 `scripts/audit-slides.js` 抓。

## 新增第六套主題

`src/themes/index.ts` 開頭的四步：

1. 複製 `src/styles/themes/evolve.css`（或最接近的那一套），改檔名、選擇器 `[data-theme='<新 id>']` 與色值
2. 在 `src/styles/index.css` 加一行 `@import "./themes/<新 id>.css";`
3. 在 `src/themes/index.ts` 的 `ThemeId` 與 `themes` 陣列各加一筆（`dark` 照實填，影響 iframe 的 `color-scheme`）
4. 跑 `pnpm check:themes <新 id>`，所有配對都要達標

再加上這幾件四步沒寫到、但會碰到的事：

- **深色主題**：`on-accent` 要是深色字、`highlight` 要是深色填色、`asset-plate` 要比 `panel` 更深，`line` 要比亮色主題亮（`dev` 對 panel 是 2.46:1、`line-soft` 1.48:1；投影機做不出黑，深底上的暗線會先被吃掉），底紋用 `line-soft` 時打個折扣（`dev` 取 55%）免得格線搶戲。參考 `dev.css` 開頭的註解
- **網路字型**：加進 `src/themes/fonts.ts` 的 `FONT_STYLESHEET`，同時給系統字備援
- **想要專屬的翻頁動畫或字體平滑**：照 `index.css` 裡 `[data-theme='casual'] .slide-enter`、`[data-theme='dev']` 的寫法加，新的 keyframes 要列進 reduced-motion 清單
- **標題也用等寬字的主題**：照 `[data-theme='dev']` 整套關掉連字（`font-variant-ligatures: none` 加 `'liga' 0, 'calt' 0`），不然標題裡的 `=>` 會被畫成 ⇒
- **`pnpm new-deck --theme <新 id>` 會被拒絕**：`scripts/new-deck.mjs` 的可用主題就是 `STARTERS` 的五個 key。
  先用既有的主題建立，再手動改 `slides.ts` 的 `slideTheme`
- **首頁主題卡**在寬螢幕是 `xl:grid-cols-5`（`md` 三欄、更窄兩欄），第六張會換到第二列；沒有對應的主題範本時，卡片會連到 `#/showcase/layouts?theme=<新 id>`
- **跑稽核**：每一份簡報都加 `?theme=<新 id>` 跑一次 `scripts/audit-slides.js`，互動頁點過按鈕再量

只想微調一兩個顏色（例如把主強調換成學校的代表色）也走這個流程：複製最接近的那一套、改 `--color-acid`。
不要直接改既有主題的值，那會影響所有用那一套的簡報。

## 換預設主題

`DEFAULT_THEME` 不只是一個常數，這幾處要一起換：

1. `src/themes/index.ts` 的 `DEFAULT_THEME`
2. `src/styles/theme.css` 的 `@theme static` 換成新預設主題的值（名冊本身不變）
3. `scripts/check-themes.mjs` 第 2 項比對寫死的是 `evolve`，要改成新的 id
4. `index.html` 的三處：`<meta name="color-scheme">`、`<meta name="theme-color">`、`html { background }`。
   它們活在 React 與 Tailwind 之外，搜尋 token 名稱找不到，最容易漏
5. `scripts/audit-slides.js` 讀不到 `--color-ink` 時的備援值是「進化」的 `ink`（只是備援，正常情況每次都從頁面讀）
