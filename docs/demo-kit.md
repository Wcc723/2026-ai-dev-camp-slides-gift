# demo-kit 零件說明

`src/components/demo-kit` 是做互動頁用的共用零件盒：狀態圓章、膠囊按鈕、假視窗、終端機、對話泡泡、提示詞卡、檔案圖示、動畫 hook、概念動畫舞台、箭頭、假游標……

- 全部只用主題 token，沒有色碼、沒有圖片，換主題自動換長相；五套主題都跑過溢出與對比稽核。
- 實際長相：〈互動元件範例集〉`#/showcase/patterns` 的第 3–4 頁「零件盒」（`?s=3`、`?s=4`）。第 5–30 頁四組範例元件也都是用這些零件拼的，想看完整寫法就打開 `src/showcase/互動範例/` 裡對應的檔案。
- 範例檔的寫法都一樣：開頭寫**用途**、**容量**、**要改的常數**、**依賴**（需要時加「給講者的操作（畫面上不寫）」），畫面上固定的字收在 `TEXT` 常數，跟題材有關的字放在 `INTRO`、`HINT`、`TITLE`、`EXAMPLE` 這類具名常數。複製之後只改這些常數就好，自己寫新元件時也照這個寫法。

---

## 怎麼引用

所有零件都從 `index.ts` 匯出，從一個地方 import 就好：

```tsx
// src/decks/<資料夾>/demos.tsx
import { AppWindow, TermLine, StatusMark, useTyping } from '../../components/demo-kit';
```

`src/decks/<資料夾>/` 是兩層，所以是 `../../`；主題範本在 `src/showcase/主題範本/<資料夾>/`，是三層（`../../../`），`pnpm new-deck` 複製時會自動改好。

---

## 共通規則（先讀這段）

1. **`.tsx` 只 export 元件**（ESLint 的 react-refresh 規則）。自己的 hook、常數、查表放 `.ts` 檔。選項陣列、計時陣列放在模組層級（元件外面），不要每次 render 重建。
2. **Tailwind 不吃拼接的 class**：`` `bg-${tone}` `` 不會產生任何 CSS，畫面上就是沒有顏色、也不會報錯。要依 tone 換色一律查表：`solidBg`、`toneText`、`tintBg`、`toneBorder`、`toneEdge`。
3. **對比**：
   - `solidBg[t]` 上只放 `text-on-accent`
   - `tintBg[t]`、`bg-highlight` 上只放 `text-paper`、`text-muted`（不要放 `faint` 或強調色的字）
   - `toneText[t]` 可以壓在 `ink`、`ink-soft`、`panel`、`panel-lift`、`code-bg` 上
   - `highlight` 永遠只當填色，不當文字色
4. **淡色底不能單獨表達狀態**：配 `` `border-l-[6px] ${toneEdge[t]}` ``、一個實心 Badge 或一個字。
5. **描邊**：卡片、面板用 `border-frame border-line`（「輕鬆」3px）。小膠囊、小徽章用 `` `${thinFrame} border-line` ``（「輕鬆」2px、其他 1px）；實心色塊用 `` `${solidFrame} border-line` ``（只有「輕鬆」有 2px 墨線，其他 0）。`border-l-[6px]` 可以疊在 `thinFrame` 後面覆蓋左邊。
6. **`pressable`**（可以按的東西掛這個 class）會設 `transform` 與 `box-shadow`：
   - 同一個元素不要再掛 `elevate-*`（陰影會互相蓋掉）或 `animate-float` 這類用 transform 的動畫，要的話包一層
   - 「輕鬆」的硬邊陰影往右下伸 3px，放在 `overflow-hidden` 容器（`AppWindow`、`SceneFrame` 畫布）或捲動清單裡貼邊時會被裁，離邊至少留 6px（`pr-1.5 pb-1.5`）
   - `:disabled` 時不會浮起
7. **減少動態效果**：所有 hook 一開始就停在最後一格、不自動播；所有 `animate-*` class 變成不播放（`animate-cover-lift` 直接隱藏）。所以基礎狀態一定要是完整可讀的畫面。
8. **計時**：只在 `useEffect` 裡用 `setTimeout` 並清掉，不用自由跑的 `setInterval`。要「從頭再來」就換 key 重新掛載（`<Fragment key={run}>`），不要手動重設一堆 state。
9. **溢出**：稽核量的是捲動容器的 scrollWidth / scrollHeight。絕對定位的東西往右、往下伸出捲動容器（包括 `bare` demo 外層的 `overflow-auto`）就會被抓到。畫布座標都要在 width × height 裡面，要藏起來用 `o: 0`。
10. **尺寸都是舞台像素**：內文 24、次要 19–22、最小 16。有一行導言時 demo 區約 1824 × 785。
11. **畫面上的字不要寫死在 JSX 裡**：固定的字（按鈕、標籤、單位、回饋句）收進模組層級的 `TEXT` 常數，帶數字的句子寫成小函式（``progress: (done, total) => `${done} / ${total}` ``）。學員換題材時只改常數，不必讀懂元件。
12. **等寬字不用連字**：`index.css` 已經對 `code` `kbd` `pre` `samp` `.font-mono` 與整套「開發者」主題關掉連字，`=>` `!==` `->` `>=` 照原樣顯示，元件不用自己再包一層 `font-variant-ligatures: none`。SVG 裡的等寬字用 `className="font-mono"`，不要寫 `fontFamily="var(--font-mono)"` 屬性或 style：全域規則只抓 `.font-mono`，寫成屬性的話，進化、專業、輕鬆、紙本主題的 `--`、`=>` 會變成連字（開發者主題整套關掉，所以看不出來）。

---

## 零件內建的字

零件自己帶了一些通用的介面字（按鈕、狀態、念給螢幕閱讀器聽的名稱）。預設值都是現在畫面上的字，不給 prop 就照舊；
要換說法（換用語、做英文版簡報）就在呼叫零件的地方給 prop，不用改 demo-kit。

| 零件 | 內建的字 | 換字的 prop |
| --- | --- | --- |
| `CopyButton` | 畫面上「複製／已複製」；念「複製提示詞」 | `labels={{ copy, copied }}`（只給一個就只換那一個）、`what` |
| `PromptCard`、`CorePromptCard` | 右上角的複製鈕（同 CopyButton） | `copyLabels`、`copyWhat` |
| `PromptParts` | 圖例前面的「三個核心」 | `legendLabel` |
| `CorePromptCard`、`PromptParts` | 核心名稱「目標／上下文／成果」 | `names={{ result: '驗收' }}` |
| `KeyResults`、`SourceTag` | 小標「關鍵成果」、「出處」 | `label`（給 `null` 不放） |
| `ReplayButton` | 「重播」 | `label` |
| `PhaseBar` | 重播鈕的「重播」；這一排念的組名「動畫階段」 | `replayLabel`、`label` |
| `SceneFrame` | 同 PhaseBar | `replayLabel`、`phasesLabel` |
| `FileTile` | 狀態標籤「讀取中／新增／已修改」 | `statusLabels={{ reading, new, modified }}`（只給要換的） |
| `StatusMark`、`Verdict` | 圓章念的「符合／不符合／待確認／部分」（StatusMark 的 `word` 為 `true` 時也印在畫面上） | `label` |
| `AiBubble`、`TypingDots` | 「思考中…」 | AiBubble 的 `typingLabel`、TypingDots 的 `label` |
| `AskCard` | 「需要你確認」「允許」「先不要」 | `title`、`yes`、`no` |
| `TargetRing` | 「點這裡」 | `label` |

主題範本把畫面上的字都放在資料檔（`demo-data.ts`、`book.ts`…）。要換上面這些字而資料檔還沒有對應的常數：在資料檔加一個，再到 `demos.tsx` 呼叫那個零件的地方把它接上 prop。

```tsx
<CopyButton text={cmd} what="指令" labels={{ copy: '拷貝', copied: '已拷貝' }} />
<SceneFrame … replayLabel="再看一次" />
<FileTile name="App.tsx" state="modified" statusLabels={{ modified: '改過了' }} />
<Verdict kind="ok" label="通過">三項檢查都過了</Verdict>
```

念給螢幕閱讀器的字是「按鈕上的字＋what」直接接起來（「拷貝指令」）；兩邊都是英數字時中間自動補一個空格（`labels={{ copy: 'Copy', copied: 'Copied' }} what="prompt"` 念「Copy prompt」）。

---

## 1. 色調與描邊（tones.ts）

九支強調色的型別與查表。名字是「角色」不是色相：`acid` 是每一套主題的主強調。

| export | 型別 | 用途 |
| --- | --- | --- |
| `Tone` | `'acid' \| 'coral' \| 'teal' \| 'blue' \| 'lime' \| 'sky' \| 'violet' \| 'amber' \| 'danger'` | 元件收的 tone prop |
| `TONES` | `readonly Tone[]` | 依序列出九支 |
| `solidBg` | `Record<Tone, string>`，例如 `'bg-teal'` | 實心底，配 `text-on-accent` |
| `toneText` | `Record<Tone, string>`，例如 `'text-teal'` | 強調色的字 |
| `tintBg` | `Record<Tone, string>`，例如 `'tint-teal'` | 不透明淡色底，上面只放 paper / muted |
| `toneBorder` | `Record<Tone, string>`，例如 `'border-teal'` | 四邊框色 |
| `toneEdge` | `Record<Tone, string>`，例如 `'border-l-teal'` | 左框色，配 `border-l-[6px]` |
| `toneVar(t)` | `(Tone \| 'paper' \| 'muted' \| 'faint' \| 'line') => string` | SVG 的 fill / stroke：回傳 `'var(--color-teal)'` |
| `thinFrame` | `string` | 小膠囊、小徽章的邊框寬度 |
| `solidFrame` | `string` | 實心色塊的邊框寬度 |

```tsx
<div className={`rounded-xl border-l-[6px] ${toneEdge[t]} ${tintBg[t]} p-4 text-paper`}>…</div>
```

---

## 2. 狀態與按鈕

### Badge

圓形小貼紙：步驟號碼、清單前面的號碼、小狀態圓點。要表達「符合／不符合」用 StatusMark，要放一個詞用 Tag。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `size` | `40` | 直徑 |
| `tone` | `'acid'` | `BadgeTone` = `Tone \| 'panel' \| 'highlight'`。強調色是實心圓配 on-accent 字；`panel` 是白底描邊；`highlight` 是第二強調填色配 paper 字 |
| `lift` | `false` | 加一層 `elevate-sm` |
| `fontSize` | 直徑的一半，最小 16 | |
| `label` | | 給了就變成 `role="img"` 加 `aria-label` |
| `className` `style` `children` | | `style` 可以放 `animationDelay` |

```tsx
<Badge tone="teal" size={48}>2</Badge>
```

### StatusMark、Verdict、statusLook

四種狀態圓章，符號是 SVG（五套主題粗細一致），永遠是「符號＋字＋實心色」：

| `StatusKind` | 符號 | 字 | 顏色 |
| --- | --- | --- | --- |
| `ok` | ✓ | 符合 | teal |
| `no` | ✕ | 不符合 | coral（`danger` 時改用 danger） |
| `ask` | ？ | 待確認 | amber |
| `partly` | △ | 部分 | blue |

自己排版需要同一套字或色時查 `statusLook[kind]`（`{ glyph, word, tone }`，型別 `StatusLook`）。

**StatusMark**：檢查清單、比較表的格子、「AI 有沒有做到」的判定。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `kind` | 必填 | `StatusKind` |
| `size` | `36` | 直徑 |
| `word` | `false` | `true` 在右邊印出上表的字（給了 `label` 就印 `label`）；給字串就印那個字 |
| `label` | 上表的字 | 念給螢幕閱讀器的字，例如 `label="通過"`。`word` 給字串時，畫面印 `word`、念 `label` |
| `pop` | `false` | 掛上去時像蓋章一樣壓下來（`animate-stamp-pop`） |
| `delay` | `0` | pop 的延遲（毫秒），一排依序蓋下去時用 |
| `danger` | `false` | `no` 改用 danger 色（刪除、不可逆的錯） |
| `wordSize` | `20` | 字的字級 |

```tsx
<StatusMark kind="ok" size={52} pop delay={i * 140} />
```

**Verdict**：圓章＋一句結論的白底膠囊（`<p role="status">`），放在比較、檢查的最後。結論不換行，建議 20 字以內。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `kind` | 必填 | `StatusKind` |
| `children` | 必填 | 一句結論 |
| `size` | `'md'` | `md`：字 22、圓章 40；`lg`：字 26、圓章 48 |
| `label` | 上表的字 | 圓章念給螢幕閱讀器的字 |
| `danger` `delay` `className` | | 同 StatusMark；圓章一定會 pop |

```tsx
<Verdict kind="no" delay={600}>還不能合併：先修好密碼提示</Verdict>
```

要重播蓋章動畫就換 key（`<Verdict key={round} …>`）。

### pillClass

散裝膠囊按鈕的 class，給「一兩顆、不成組」的按鈕用（「看過程」「揭曉」）。成組互斥的選項改用 PillGroup。

`pillClass(active: boolean, size: PillSize = 'md'): string`；`PillSize` = `'lg' | 'md' | 'sm'`（lg 高 52、字 22，給整頁唯一、一定要先按的那一顆；md 高 44、字 20；sm 高 36、字 17）。選中是實心 acid 配挖空字，沒選是白底描邊、hover 變 panel-lift。已經含 `pressable`。

```tsx
<button type="button" className={pillClass(open)} aria-pressed={open} onClick={toggle}>看過程</button>
```

### PillGroup、SegmentedSwitch

只能選一個的一組選項，兩個都是受控元件（`value` 由你保管，`onChange` 拿到新的 id）。

- **PillGroup**：一排獨立的膠囊，選項是「內容」（三個情境、四個步驟），3–6 個、可換行。
- **SegmentedSwitch**：裝在凹下去的軌道裡（lg 高 48、字 22；md 高 40、字 20；sm 高 32、字 17），選項是「檢視方式」，2–4 個短詞。

| prop | 說明 |
| --- | --- |
| `options` | `readonly PillOption<T>[]`，`PillOption` = `{ id: T; label: ReactNode; note?: ReactNode }`；`note` 是膠囊裡小一號的補充字 |
| `value` / `onChange` | 目前的 id、`(id: T) => void` |
| `label` | 必填，念給螢幕閱讀器聽的組名 |
| `size` | `PillSize`：`'md'`（預設）、`'sm'` 或 `'lg'` |

```tsx
type View = 'prompt' | 'reply';
const VIEWS: readonly PillOption<View>[] = [
  { id: 'prompt', label: '提示詞' },
  { id: 'reply', label: 'AI 回覆' },
];
// 元件裡：const [view, setView] = useState<View>('prompt');
<SegmentedSwitch label="檢視" options={VIEWS} value={view} onChange={setView} />
```

可以複選的話不要用這兩個，自己用 `pillClass` 做，每顆的 `aria-pressed` 各自獨立。

### CopyButton、writeClipboard

**CopyButton**：一鍵複製投影片上的那段字。按下去圖示變勾、字變「已複製」、底色換成 highlight，1.5 秒後回來；兩個字疊在同一格（寬度取長的那個），寬度不會跳。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `text` | 必填 | 要複製的原文，**必須跟畫面上的字一字不差** |
| `what` | `'提示詞'` | 螢幕閱讀器念「複製{what}」 |
| `labels` | `{ copy: '複製', copied: '已複製' }` | 畫面上的兩個字，型別 `Partial<CopyLabels>`，只給一個就只換那一個。螢幕閱讀器念的也跟著換（「拷貝指令」），所以兩個字都寫成動詞 |
| `size` | `'md'` | md 高 40、字 19；sm 高 34、字 17 |

```tsx
<CopyButton text="pnpm dev" what="指令" size="sm" />
<CopyButton text={PROMPT} labels={{ copy: '拷貝', copied: '已拷貝' }} />
```

PromptCard、CorePromptCard 右上角的複製鈕用 `copyWhat`、`copyLabels` 轉進來。

**writeClipboard**：`writeClipboard(text: string): Promise<boolean>`。先用 Clipboard API，沒有權限時退回隱藏 textarea＋`execCommand('copy')`，回傳有沒有成功。自己做複製互動時用；一般直接用 CopyButton。

---

## 3. 標籤與文字（labels.tsx）

### SectionLabel

區塊上方的小標（18px、`font-display`、faint）。faint 色，所以只放在 panel、ink 系的底上，不要放在 tint 或 highlight 上。

```tsx
<SectionLabel>專案結構</SectionLabel>
```

### Tag

一個詞的小膠囊：新增、已修改、前端、示意。不是按鈕。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `tone` | `'acid'` | `TagTone` = `Tone \| 'panel' \| 'highlight' \| 'ink'` |
| `variant` | `'solid'` | `solid`：實心配挖空字；`soft`：tint 底＋2px 同色實心邊框＋paper 字。`panel`、`highlight`、`ink` 三種不分 variant |
| `size` | `'md'` | md 高 30、字 17；sm 高 26、字 16 |

```tsx
<Tag tone="amber">已修改</Tag> <Tag tone="blue" variant="soft">前端</Tag> <Tag tone="danger" size="sm">別上傳</Tag>
```

### KeepNames、TailText

兩個中文斷行小幫手，只加 `<span class="whitespace-nowrap">`，複製出去的字不會變。

- **KeepNames**（`text`、`keep = []`）：把英數識別字（`LoginForm.tsx`、`src/app`、`use-auth`）與 `keep` 裡的詞包成不斷行，中英混排不會從中間拆開。
- **TailText**（`text`、`seps = '，、：'`、`limit = 12`、`latinHalf = true`、`keep = []`）：從句尾往前找標點，最後那一段在 `limit` 個字以內就整段一起換行，不留兩三個字孤零零掛在最後一行；前段照 KeepNames 處理。英數算半個字。**任何會換行的中文句子都建議包一層。**

`limit` 什麼時候要調（預設 12 不改：全站的句子是照 12 排過的）：

- 截圖裡最後一行只剩一兩個字，而最後一個標點之後那段是 13–16 個字：給 `limit={16}`。常見在窄卡片、側欄、表格格子裡的說明句。
- 上限是「這個框一行放得下的字數減 2」：22px 字、400 寬的框一行約 17 個字，`limit` 最多 15。超過的話，不換行的那一段比框還寬，會整段凸出去（稽核會抓到溢出）。
- 寬的框（一行 40 個字以上）用預設就好；調大只會讓第一行提早斷，留一大段空白。
- 句子裡的標點不是「，、：」（例如「；」）時，用 `seps` 加進去（`seps="，、：；"`），不要靠調大 `limit`。

稽核抓不到行尾孤字，只有截圖看得出來；改了字之後要看一次畫面。

```tsx
<p className="text-[24px]"><TailText text="幫登入頁加上表單驗證，錯誤訊息用繁體中文。" /></p>
<KeepNames text="打開 src/components/LoginForm.tsx 再執行 npm run dev" keep={['npm run dev']} />
```

---

## 4. 畫面

### AppWindow、WindowDots

假視窗，讓學員認得「這是在哪個畫面裡發生的」。三種 `variant`：

- `window`：一般 App（標題列＋內容）
- `browser`：多一條網址列（給 `url`，鎖頭圖示＋等寬字）
- `terminal`：內容區是程式碼井底色（`code-bg`）、等寬字 20、行高 1.6，裡面放 TermLine

| prop | 預設 | 說明 |
| --- | --- | --- |
| `variant` | `'window'` | `AppWindowVariant` |
| `title` | | 標題列的字（browser 在網址列左邊；terminal 是等寬字） |
| `url` | | browser 的網址，用虛構的就好（`app.example.dev/login`） |
| `right` | | 標題列最右邊（muted 小字、`ReplayButton size="sm"`、計數） |
| `footer` | | 視窗底部的說明條（字 20） |
| `size` | `'md'` | 標題列 md 52、sm 40（小視窗、並排三個以上時） |
| `elevated` | `true` | 外框陰影 |
| `label` | | 念給螢幕閱讀器聽的視窗名稱 |
| `bodyClassName` | | 整個換掉內容區的內距；預設 window／browser 是 `gap-4 p-6`、terminal 是 `gap-1 px-6 py-5` |

視窗不定高，由外面決定（`className="h-[420px]"` 或放進 flex 欄 `flex-1`）。外框是 `overflow-hidden`：放不下的會被裁掉（稽核會抓到），裡面的卡片不要加 `elevate`，`TargetRing` 的「點這裡」也要離頂端 40px。

```tsx
<AppWindow variant="terminal" title="~/login-app" right={<ReplayButton size="sm" onClick={replay} />}>
  <TermLine kind="cmd">npm test</TermLine>
</AppWindow>
```

**WindowDots**（`size = 14`）：coral、amber、teal 三顆圓點，自己畫標題列時用。

### TermLine

終端機裡的一行，只放在 `AppWindow variant="terminal"`（或其他 `bg-code-bg`）裡。

| `kind`（`TermKind`） | 長相 |
| --- | --- |
| `cmd` | 前面自動加 acid 色的 `$ `（不可選取），字是粗體 |
| `out`（預設） | 一般輸出 |
| `ok` | 前面 `✓ `，ok 色 |
| `err` | 前面 `✕ `，error 色 |
| `dim` | 次要輸出，註解色 |

其他 props：`caret`（行尾一個閃爍的方塊游標）、`prompt = '$'`（換掉 cmd 的提示字元）。空行也保有一行高。要讀懂的程式碼改用 `code` 版型（有語法色與高亮列）。

```tsx
const { shown, done } = useTyping('npm test', 110);
<TermLine kind="cmd" caret={!done}>{shown}</TermLine>
```

### 對話（Chat.tsx）

通常放在 `AppWindow` 的內容區裡，內容區給 `flex flex-col gap-4`。頭像是 SVG 小機器人或「AI」兩個字，不要用任何點陣圖或吉祥物。

| 元件 | 用途與主要 props |
| --- | --- |
| `UserBubble` | 你說的話：靠右、實心 acid、字 22。`children` |
| `AiBubble` | AI 的回答：靠左、panel-lift 底、字 22、帶頭像。`typing`（`true` 時泡泡裡是「思考中」，不用 children）、`typingLabel`（換掉「思考中」）、`avatar = 'bot'`（`'mono'` 是「AI」字樣，`false` 不放）、`avatarSize = 52`。寬度上限是 `min(100% − (avatarSize + 12)px, max(84%, 560px))`：寬的欄（約 670 以上）維持整列的 84%，右邊留白看得出是對話；窄的欄可以用到頭像右邊剩下的全部寬度 |
| `AiAvatar` | 頭像本身：`size = 52`、`variant = 'bot' \| 'mono'` |
| `MiniBubble` | 小螢幕、縮圖裡的一句話（字 17）：`from`（`'you' \| 'ai'`，必填） |
| `TypingDots` | 「思考中…」三顆依序跳動的點（`role="status"`）：`label = '思考中'`、`bare`（不要外框膠囊） |

```tsx
<UserBubble><TailText text="幫登入頁加上表單驗證。" /></UserBubble>
<AiBubble typing={beat < 1}>好，我會改 LoginForm.tsx。</AiBubble>
```

**AskCard**：Agent 停下來問你，一句問題加「允許」「先不要」兩顆按鈕。左邊 6px amber 粗框加「⚠ 需要你確認」是它的狀態訊號。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `children` | 必填 | 問題本身 |
| `title` | `'需要你確認'` | |
| `yes` / `no` | `'允許'` / `'先不要'` | 兩顆按鈕的字 |
| `value` | `null` | `AskChoice \| null`（`AskChoice` = `'yes' \| 'no'`） |
| `onChoose` | | 給了就真的可以按（受控）：選了之後被選的那顆變 highlight 加 ✓，兩顆都鎖住；不給就是純展示 |
| `size` | `'md'` | 問題字 md 21、sm 17 |

```tsx
<AskCard value={choice} onChoose={setChoice}>要修改 LoginForm.tsx 嗎？</AskCard>
```

聊天串的節奏用 `useBeat` 控制，要重來就換 key 重新掛載整串。

### 提示詞卡（PromptCard.tsx、prompt.ts）

學員要照著貼的提示詞。一頁只放提示詞＋關鍵成果，結果的畫面放下一頁。卡片外觀：`elevate-sm`、圓角、`border-frame`、`bg-panel`、`p-6`；表頭是 highlight 底的標籤膠囊、`where`（18px muted）與右邊的 CopyButton。**複製出去的字永遠等於畫面上的字。**

**PromptCard**：一則照原文顯示的提示詞，保留換行。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `text` | 必填 | 原文 |
| `label` | `'提示詞'` | 左上角的膠囊 |
| `where` | | 貼在哪裡（「貼到 Claude Code」） |
| `marks` | | 要做記號的行號（以 `\n` 切開，0 起算）：`highlight` 底色＋4px 實心 acid 底線。`highlight` 每套主題的顏色不同，不一定是黃色（進化是淡青、開發者是深綠），說明時講「畫底色的那一行」 |
| `copyWhat` | `'提示詞'` | 複製鈕念「複製{copyWhat}」（轉給 CopyButton 的 `what`） |
| `copyLabels` | `{ copy: '複製', copied: '已複製' }` | 複製鈕畫面上的字（轉給 CopyButton 的 `labels`） |
| `textClass` | `'text-[21px] leading-[1.65]'` | |

```tsx
<PromptCard label="追問" where="貼到 Agent" text={'跑一次 npm test，\n把沒通過的項目整理成一張表。'} marks={[1]} />
```

**CorePromptCard**：照「目標／上下文／成果」三段寫的提示詞，每段左邊一顆固定顏色的實心膠囊（目標 blue、上下文 amber、成果 violet）。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `prompt` | 必填 | `CorePrompt` = `{ goal, context, result }`，每段是字串或字串陣列（陣列顯示成條列） |
| `label` / `where` | `'提示詞'` / | 同 PromptCard |
| `copyWhat` / `copyLabels` | | 同 PromptCard |
| `names` | `{}` | `CoreNames`：改核心的名稱，例如 `{ result: '驗收' }` |
| `marks` | | `CorePromptMarks`：要做記號的行，例如 `{ context: [1] }` |
| `textClass` | `'text-[21px] leading-normal'` | |

```tsx
const PROMPT: CorePrompt = {
  goal: '幫登入頁加上表單驗證',
  context: ['表單用 React Hook Form', '錯誤訊息用繁體中文'],
  result: ['Email 格式不對時顯示提示', 'npm test 全部通過'],
};
<CorePromptCard prompt={PROMPT} where="貼到 Agent" />
```

**PromptParts**：一段話裡把三個核心各自標色（tint 底＋3px 實色底線），下面附「三個核心」圖例（只列有用到的）。教「這句話哪裡是目標」時用。props：`parts`（`readonly PromptPart[]`，`PromptPart` = `string | readonly [Core, string]`）、`legend = true`、`legendLabel = '三個核心'`（圖例前面的小字）、`names`、`textClass = 'text-[22px] leading-[1.9]'`。

```tsx
<PromptParts parts={['請', ['goal', '幫登入頁加上驗證'], '，', ['context', '用 React Hook Form'], '。']} />
```

**KeyResults**：「關鍵成果」打勾清單，每一項是「看哪裡：應該長怎樣」，前面一顆 teal ✓ Badge。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `items` | 必填 | `readonly KeyResult[]`，`KeyResult` = `{ where: ReactNode; should: ReactNode }` |
| `label` | `'關鍵成果'` | 上面的小標，給 `null` 不放 |
| `size` | `'md'` | `md`：字 20、勾 32、小標 18，放在提示詞下方當配角；`lg`：字 24、勾 40、小標 20，當這一頁的主角 |

```tsx
<KeyResults size="lg" items={[{ where: '登入頁', should: 'Email 格式不對時顯示提示' }, { where: '終端機', should: 'npm test 全部通過' }]} />
```

**SourceTag**：行內的「出處」小膠囊（高 28、字 16）。props：`children`、`label = '出處'`（給 `null` 不放）。

```tsx
<p>先寫測試再改程式<SourceTag>課程第 3 週</SourceTag></p>
```

**資料與工具**（prompt.ts）：

- `promptText(input, names?)`：產生複製用的純文字。`CorePrompt` 會排成「目標：…」，多行的段落每行前面加「・」；`PromptPart[]` 就是把文字照順序接起來。
- `coreLook[core]` = `{ name, tone }`、`CORE_ORDER`（`['goal', 'context', 'result']`），型別 `Core`、`CoreNames`、`CorePrompt`、`PromptPart`。

---

## 5. 文件與檔案（doc.tsx、files.ts）

全部是 HTML 或 inline SVG。專案結構、AI 讀了哪些檔、改了哪些檔、資料怎麼流動時用。

| 元件 | 用途與主要 props |
| --- | --- |
| `FakeLines` | 文件上的假文字線條（純裝飾）。`widths`（數字是像素、字串是 CSS，例如 `'80%'`）、`height = 10`、`gap = 8`、`tone = 'bg-faint/25'` |
| `Marked` | 螢光筆標出原文重點（`marker` utility，highlight 色）。`children` |
| `FileChip` | 檔名＋彩色副檔名方塊，清單或對話裡提到檔案時用。`name`、`ext`（沒給就從檔名推，`.env*` 顯示 ENV）、`tone`（沒給就照副檔名）、`note`（右邊的補充，例如一個 Tag）、`size = 'md'`（md 高 44、檔名 19；sm 高 36、檔名 17） |
| `FileTile` | 檔案總管裡的檔案圖示。`name`、`ext`、`tone`、`state = 'idle'`：`reading` 讀取中（blue）、`new` 新增（teal）、`modified` 已修改（amber），狀態是 tint 底＋實色邊框＋實心字標籤；`idle` 時標籤位置保留，換狀態不會跳。`statusLabels` 換掉狀態字，只給要換的那幾個（`{ modified: '改過了' }`），標籤不換行，寬 128 約放得下 5 個中文字。`width = 128`（舞台像素）：128 約放得下 10 個英數字（`Login.tsx`），更長的檔名會在最後一個點前換行、跟旁邊的方塊參差；不想換行就加大，150 約 12 個字（`ExpenseList.tsx`）、180 約 15 個字（`useLocalStorage.ts`）。**同一列的 FileTile 給同一個 width** |
| `TreeRow` | 資料夾樹的一列（高 44）。`name`、`folder`（資料夾 20 粗體、檔案 19，都是等寬字）、`pill`（名字右邊的 Tag 或 StatusMark）、`active`（tint-acid 底＋6px 左實條）、`tone`（圖示顏色）、`plainName`（預設 `false`：`.` 開頭的名字會用 DotName 標點；給 `true` 就照原樣顯示） |
| `TreeChildren` | 子層，左邊畫 L 形連線（最後一個是圓角 └）。`children` |
| `DotName` | `.env`、`.claude` 這種開頭有點的名字，把點用 highlight 框出來。`name`。TreeRow 預設會用它。**只在教「開頭有點的隱藏檔」時用**；畫面上只是順帶出現 `.env.local`、`.gitignore` 時，那塊底色投影出來容易被看成反白選取，TreeRow 給 `plainName` |
| `FolderGlyph` | 資料夾 SVG。`size = 28`、`tone = 'amber'` |
| `MiniDoc` | 沿流程移動的小文件（40 × 52）。`tone = 'blue'`、`rotate` |
| `MiniTable` | 小表格，第一列是色帶表頭。`tone = 'teal'`、`cols = 3`、`rows = 4` |
| `MiniDiff` | 小 diff（44 × 52），刪掉的行是 coral 的 −、加上的行是 teal 的 +（最多 4 行）。`removed = 1`、`added = 2` |

```tsx
<FileChip name=".env.local" note={<Tag tone="danger" size="sm">別上傳</Tag>} />
<FileTile name="LoginForm.tsx" state="modified" width={150} />
<div>
  <TreeRow folder name="src" />
  <TreeChildren>
    <TreeRow name="App.tsx" active pill={<Tag tone="amber" size="sm">已修改</Tag>} />
    <TreeRow name="main.tsx" />
    <TreeRow name=".env.local" plainName />
  </TreeChildren>
</div>
```

**files.ts**：副檔名的顏色與標籤，FileChip、FileTile、TreeRow 共用；自己畫檔案相關的圖解時也從這裡拿，整份簡報的「TS 是什麼顏色」才會一致。

- `extTone`：ts sky、tsx violet、js / jsx amber、json lime、md / mdx teal、css blue、html coral、env danger、yml / yaml violet、py blue、sh lime、txt teal、pdf coral
- `extOf(name)`：`App.tsx` → `'TSX'`、`.env.local` → `'ENV'`、`README` → `''`
- `toneOfExt(ext)`：查 `extTone`，不認得的回傳 `'acid'`
- `FileState` = `'idle' | 'reading' | 'new' | 'modified'`；`fileStateLook[state]` = `{ word, tone }`（不含 idle）。這裡的 `word` 是預設字，要換說法給 FileTile 的 `statusLabels`，不要改這張表

---

## 6. 動畫 hook（motion.ts）

共同規則：減少動態效果時一開始就停在最後一格、不自動播；計時都是 `useEffect` 裡會清掉的 `setTimeout`；要從頭再播就用回傳的 `run` 當 key 重新掛載。只是「出現時彈一下」的話直接掛 CSS class（見第 11 節），不需要 hook。

| export | 簽名 | 用途 |
| --- | --- | --- |
| `useStepper` | `(total: number, holdMs: Holds = 1500) => Stepper` | 掛上去就從第 0 格自動走到第 `total` 格，第 n 格停 `holdMs[n]` 毫秒。回傳 `{ frame, run, playing, go(n), replay(), playFrom(n) }`：`go` 跳格並停止自動播（跳回 0 時 run + 1），`replay` 從 0 重播，`playFrom` 從 n 接著播 |
| `useFramePlayer` | `(last: number, holdMs: Holds = 1000) => { frame, run, playing, play(from = 0, to = last) }` | 一開始就停在 `last`（完整畫面），按了才播一段；`play(n, n)` 直接跳到第 n 格。適合「先看結果，再按播放看過程」 |
| `useTyping` | `(text: string, msPerChar = 55, enabled = true) => { shown, done, typing }` | 打字機。`enabled` 為 false 時 `shown` 是空字串；`text` 換掉會從頭打 |
| `useEntered` | `() => boolean` | 掛上去兩幀之後才變 true，讓 CSS transition 有起點 |
| `useBeat` | `(times: readonly number[]) => number` | 掛上去過了 `times[i]` 毫秒就回傳 i + 1（0 是還沒開始）。**`times` 一定要是模組層級的常數**，否則計時會一直重來 |
| `poseStyle` | `(pose: Pose, options?: PoseOptions) => CSSProperties` | 把位置換成 `transform` 加 `opacity` 加 `transition` |
| `fadeStyle` | `(show: boolean, delay = 0, ms = 400) => CSSProperties` | 原地淡入淡出 |
| `prefersReducedMotion` | `() => boolean` | 系統是否要求減少動態效果 |
| `MOVE_EASE` / `SPRING_EASE` | `string` | `cubic-bezier(0.65, 0, 0.35, 1)` 慢進慢出 / `cubic-bezier(0.34, 1.56, 0.64, 1)` 彈簧 |

型別：

- `Holds` = `number | readonly number[]`。`useStepper` 只讀「現在這一格」的那個數字，所以陣列每次 render 換新也不會重設計時（但放在模組層級還是比較清楚）。
- `Pose` = `{ x, y, r?, s?, o? }`：x、y 是左上角的畫布座標，r 旋轉（度）、s 縮放、o 透明度，旋轉縮放以中心為原點。
- `PoseOptions` = `{ delay = 0, ms = 950, fade = 'late', ease = MOVE_EASE }`；`Fade` = `'late'`（要消失的東西前 60% 路程保持看得到）或 `'even'`（原地同時淡掉）。
- `Stepper`：`useStepper` 的回傳值。

```tsx
const PHASES = [{ name: '讀檔' }, { name: '改寫' }, { name: '回報', caption: '測試通過，回報給你。' }];
const HOLD = [1200, 1400, 1400];
// 元件裡：
const s = useStepper(PHASES.length - 1, HOLD);
```

---

## 7. 概念動畫舞台（scene.tsx）

要演出「東西怎麼變」時用：資料流進 Agent、檔案被讀走、卡片換位置。只是一段文字一段一段出現的話，用一般排版加 `animate-*` class 就好。

### SceneFrame

整個框：上面 PhaseBar、中間固定座標的畫布、下面一行字幕（有任何一個階段寫了 `caption` 才有，高 64、字 24 粗，最後一個階段換成 highlight 底）。

| prop | 說明 |
| --- | --- |
| `phases` | `readonly Phase[]`，`Phase` = `{ name: string; caption?: string }`。name 2–6 個字，caption 一句話（字幕只有一行） |
| `phase` / `run` | `useStepper` 的 `frame` 與 `run`（畫布內容用 run 當 key，重播時重新掛載） |
| `onGo` / `onReplay` | `useStepper` 的 `go` 與 `replay`（兩個都必填） |
| `width` / `height` | 畫布座標框的寬高，放在剩下空間的正中間 |
| `lead` | PhaseBar 最左邊的東西，例如 `<Tag tone="highlight">以登入頁為例</Tag>` |
| `label` | 畫布在演什麼（念給螢幕閱讀器聽，會接上目前階段的名稱與字幕） |
| `replayLabel` | 重播鈕上的字，預設「重播」（轉給 PhaseBar） |
| `phasesLabel` | 階段膠囊那一排念給螢幕閱讀器的組名，預設「動畫階段」（轉給 PhaseBar 的 `label`） |

- 有一行導言時，座標框建議不超過 1780 × 630（扣掉 PhaseBar 與字幕列之後的空間）。
- 畫布是 `role="img"`：**不要在畫布裡放可以按的按鈕**，互動放在 PhaseBar 或畫布外面。

### PhaseBar、ReplayButton

- **PhaseBar**：「1 讀檔 → 2 改寫 → 3 回報」的階段膠囊（高 48），點了跳到那一段。現在這一段實心 acid（`aria-current="step"`）、走過的 highlight、還沒到的白底，最右邊是重播。props：`phases`（`Phase` 或字串）、`phase`、`onGo`、`onReplay`（不給就不放重播鈕）、`replayLabel`（重播鈕上的字，預設「重播」）、`lead`、`label = '動畫階段'`（這一排念給螢幕閱讀器的組名）。不用 SceneFrame 時也可以單獨用。
- **ReplayButton**：↻ 按鈕。props：`onClick`（必填）、`label = '重播'`、`size = 'md'`（md 高 44、字 19；sm 高 40、字 18，放在視窗標題列）。

### 畫布上的東西

| 元件 | 用途與 props |
| --- | --- |
| `Mover` | 會動的東西：絕對定位、以中心為原點，只換 `pose`。`pose`、`w`、`h`（必填）、`delay = 0`、`ms`（預設 950）、`layer = 1`、`fade`、`ease`。`o: 0` 時不吃點擊、螢幕閱讀器略過。型別 `MoverProps` |
| `EnterMover` | 掛上去先在 `from`，兩幀後移到 `pose`：第 1 階段一開場就要動的東西。props 同 Mover 再加 `from` |
| `Place` | 不會動的東西（節點框、背景區塊）。`x`、`y`、`w`、`h`、`layer = 0` |
| `Stamp` | 蓋章：`on` 變成 true 時以彈簧曲線從 0.2 放大到 1。`on`、`x`、`y`、`w`、`h`、`r = 0`（蓋歪一點，例如 -8）、`delay = 0`、`layer = 6` |

規則：東西一直掛著、只換 pose，不要用 `&&` 讓它出現消失；座標寫成常數，不要量 DOM（舞台是縮放過的）；起點、終點都在畫布裡，要藏就 `o: 0`。

```tsx
<SceneFrame phases={PHASES} phase={s.frame} run={s.run} onGo={s.go} onReplay={s.replay} width={1040} height={470} label="Agent 讀檔改檔">
  <Place x={40} y={40} w={200} h={120}>
    <div className="grid size-full place-items-center rounded-xl border-frame border-line bg-ink-soft text-[20px] text-paper">專案資料夾</div>
  </Place>
  <Mover pose={s.frame >= 1 ? { x: 876, y: 74 } : { x: 110, y: 74 }} w={40} h={52}><MiniDoc tone="teal" /></Mover>
  <Stamp on={s.frame >= 2} x={600} y={290} w={60} h={60} r={-8}><StatusMark kind="ok" size={52} /></Stamp>
</SceneFrame>
```

---

## 8. 箭頭（paths.ts、arrows.tsx）

### 路徑產生器

給起點、終點（`Pt` = `readonly [x, y]`），回傳 SVG path 的 `d` 字串：

| 函式 | 線的樣子 |
| --- | --- |
| `straight(a, b)` | 直線 |
| `bezier(a, b, bend = 0)` | 往一側彎的弧線，`bend` 的正負決定往哪邊彎 |
| `leader(a, b, stub = 18)` | 引線：水平出、斜過去、水平進（標註、說明卡連到原文） |
| `elbow(a, b, mode = 'hv', radius = 12)` | 直角折線，`'hv'` 先水平再垂直、`'vh'` 反過來，轉角帶圓角 |
| `sCurve(a, b)` | 上下兩層之間的 S 形曲線（決策樹） |
| `midpoint(a, b): Pt` | 兩點的中點，擺標籤用 |

### ArrowLayer、ArrowLabel

**ArrowLayer**：疊在畫布上的一層 SVG 箭頭（座標就是畫布座標，`aria-hidden`、不吃點擊）。

| prop | 預設 | 說明 |
| --- | --- | --- |
| `width` / `height` | 必填 | 跟 SceneFrame 的座標框一樣 |
| `arrows` | 必填 | `readonly ArrowSpec[]` |
| `labels` | `[]` | `readonly SvgLabel[]`：直接畫在 SVG 裡的字，自帶一圈 panel 色外框 |
| `show` | `true` | 整層淡入淡出 |
| `delay` / `drawMs` | `0` / `700` | 延遲、`draw` 的線畫多久 |
| `layer` | `5` | 疊放順序 |
| `children` | | 放 ArrowLabel，跟著這一層一起淡入淡出 |

- `ArrowSpec` = `{ d, tone?, style?, head?, width?, draw? }`：`tone` 預設 `acid`（`ArrowTone` = `Tone | 'paper' | 'muted' | 'faint' | 'line'`）、`style` 是 `'solid'`（預設）／`'dashed'`／`'dotted'`、`head = true`、`width = 4`、`draw` 讓線從起點畫到終點（只對實線有效，畫完箭頭尖才出現）。
- `SvgLabel` = `{ x, y, text, tone?, size?, anchor? }`：`tone` 預設 paper（不能用 line）、`size` 預設 19（最小 16）、`anchor` 預設 middle。

**ArrowLabel**：箭頭旁的 HTML 小膠囊（高 36、字 19），`x`、`y` 是膠囊中心的畫布座標。預設白底描邊；給 `tone` 就是實心強調色。

慣例：去程實線，回程或「沒接上」用 dashed、dotted（樣式本身就是訊號，不只靠顏色）。箭頭尖會超出終點約 4px，終點離目標框留 6–8px。

```tsx
<ArrowLayer width={1040} height={470} show={s.frame >= 1}
  arrows={[{ d: bezier([244, 100], [794, 100], -50), tone: 'teal', draw: true }, { d: leader([900, 168], [640, 300]), tone: 'coral', style: 'dashed' }]}>
  <ArrowLabel x={520} y={40}>讀取</ArrowLabel>
</ArrowLayer>
```

---

## 9. 游標（Cursor.tsx）

操作示範畫面要指出「下一步按哪裡」時用。真的可以按的按鈕就不需要假游標。

- **Cursor**：SVG 假游標（paper 填色、panel 描邊），出現時彈一下。props：`size = 36`、`pressed = false`（按下縮成 0.88）、`bounce = true`。
- **TargetRing**：包住「要按的那個元素」：3px acid 外框、右下角內側放游標、正上方一顆「點這裡」acid 膠囊（往上伸約 38px）。props：`label = '點這裡'`（給 `null` 不放）、`pressed = false`、`show = true`（false 時只留原本的元素，版面不跳）、`cursorSize = 30`。
  - 被包的元素至少 30px 高；游標會蓋到最後一兩個字，必要時給按鈕多一點右內距（`pr-10`）
  - 上方要留 40px，不要貼著 `overflow-hidden` 容器（例如 AppWindow）的頂端

```tsx
<TargetRing pressed={frame === 2}><span className={pillClass(false)}>送出</span></TargetRing>
```

---

## 10. 導覽（nav.ts）

同一份簡報裡的跳頁：議程卡「點了跳到那一章」、決策樹的「回去看」、總結頁連回細節頁。跳到別份簡報改用 react-router 的 `<Link>`；一般的下一頁交給鍵盤與頁尾。

**按頁的 `id` 跳，不要按頁碼跳。** 學員會刪頁、調頁序，寫死的頁碼一變就跳錯頁，而且不會報錯。

| export | 簽名 | 用途 |
| --- | --- | --- |
| `useJumpToStep` | `() => (id: string) => void` | 跳到 `id` 是這個值的那一頁（`steps` 裡的 `id`）。找不到（那一頁被刪了）就什麼都不做 |
| `usePageOf` | `() => (id: string) => number` | 那一頁現在是第幾頁，1 起算；被刪掉了回傳 0。按鈕上要寫「看第 N 頁」、或要決定按鈕顯不顯示時用 |
| `DeckStepsContext` | `Context<readonly string[]>` | 這份簡報每一頁的 `id`（照順序）。`SlideTemplate` 會自動提供，demo 不用接任何東西；自己寫測試或在簡報外渲染 demo 時才需要手動包一層 |
| `useJumpTo` | `() => (page: number) => void` | 舊的寫法：跳到第幾頁（1 起算，跟 `?s=` 一樣）。頁序一變就跳錯，新寫的一律用 `useJumpToStep` |

三個 hook 都只換網址的 `s`、保留 `?theme=` 這類其他參數，也不會塞滿上一頁紀錄。

```tsx
// 頁的 id 放在資料常數裡（.ts 檔或 .tsx 的模組層級），不要寫頁碼
const BACK_TO = 'budget';

// 元件裡
const jumpTo = useJumpToStep();
const pageOf = usePageOf();
const page = pageOf(BACK_TO);

{page > 0 && (
  <button type="button" className={pillClass(false, 'sm')} onClick={() => jumpTo(BACK_TO)}>
    看第 {page} 頁
  </button>
)}
```

目標頁被刪掉時 `page` 是 0，按鈕整顆藏起來，不會留下一顆按了沒反應的按鈕。實例：範例集的 `c-decision.tsx`（決策樹結果的「看第 N 頁」）、專業範本第 2 頁的「看依據」。

---

## 11. CSS class（`src/styles/index.css`，任何元素都能掛）

| class | 作用 |
| --- | --- |
| `pressable` | 可以按的東西的按壓感（注意事項見共通規則第 6 點） |
| `animate-bounce-in` | 360ms 彈出來 |
| `animate-stamp-pop` | 420ms 蓋章：從大、斜、透明壓下來 |
| `animate-float` / `animate-float-slow` | 4.5s / 6.5s 上下飄 12px，可以用 `--float-rotate` 加一點固定角度 |
| `animate-reveal-hint` | 1.2s 上下輕跳 6px，提示「可以點」 |
| `animate-strike-draw` | 刪除線從左往右畫過去 |
| `animate-value-drop` | 620ms 新的數值從上面掉下來、彈一下 |
| `animate-cover-lift` | 560ms 蓋住答案的卡片往上掀走，結束停在看不見 |
| `caret-blink` | 游標閃爍 |
| `marker` | 螢光筆（highlight 色，只畫在字的下半部） |
| `tint-<顏色>` | 不透明淡色底，例如 `tint-teal` |

這些動畫的基礎狀態就是終點（`animate-cover-lift` 例外，它的終點是看不見）：用 `style={{ animationDelay: '300ms' }}` 錯開，要重播就換 key。減少動態效果時全部不播放，`animate-cover-lift` 直接隱藏。自己新增的 keyframes 也要列進 `index.css` 最下面的 reduced-motion 清單。

---

## 12. 交付前

- `npx eslint <你的檔案>`、`npx tsc -p tsconfig.app.json --noEmit`，最後 `pnpm lint && pnpm build`。
- 逐頁稽核溢出與對比，五套主題都要跑（`?theme=evolve|pro|casual|dev|paper`），步驟見 `docs/readme-presentation.md` 的〈完成的標準〉。
- 互動之後的畫面一樣要過稽核：把每一顆按鈕都點過、等自動播放跑完，再量一次。計時之後才出現的按鈕（例如聊天串最後才跳出來的 AskCard）也要點到。

---

## 完整 export 清單

| 檔案 | export |
| --- | --- |
| `tones.ts` | `TONES` `solidBg` `toneText` `tintBg` `toneBorder` `toneEdge` `toneVar` `thinFrame` `solidFrame`，型別 `Tone` |
| `Badge.tsx` | `Badge`，型別 `BadgeProps` `BadgeTone` |
| `status.ts` | `statusLook`，型別 `StatusKind` `StatusLook` |
| `StatusMark.tsx` | `StatusMark` `Verdict`，型別 `StatusMarkProps` `VerdictProps` |
| `pill.ts` | `pillClass`，型別 `PillSize` |
| `PillToggle.tsx` | `PillGroup` `SegmentedSwitch`，型別 `PillOption` `PillGroupProps` |
| `CopyButton.tsx` | `CopyButton`，型別 `CopyLabels` |
| `clipboard.ts` | `writeClipboard` |
| `labels.tsx` | `SectionLabel` `Tag` `KeepNames` `TailText`，型別 `TagTone` |
| `AppWindow.tsx` | `AppWindow` `WindowDots`，型別 `AppWindowVariant` |
| `Terminal.tsx` | `TermLine`，型別 `TermKind` |
| `Chat.tsx` | `AiAvatar` `UserBubble` `AiBubble` `MiniBubble` `TypingDots` `AskCard`，型別 `AskChoice` |
| `PromptCard.tsx` | `PromptCard` `CorePromptCard` `PromptParts` `KeyResults` `SourceTag`，型別 `CorePromptMarks` `KeyResult` |
| `prompt.ts` | `promptText` `coreLook` `CORE_ORDER`，型別 `Core` `CoreNames` `CorePrompt` `PromptPart` |
| `doc.tsx` | `FakeLines` `Marked` `FileChip` `FileTile` `TreeRow` `TreeChildren` `DotName` `FolderGlyph` `MiniDoc` `MiniTable` `MiniDiff` |
| `files.ts` | `extTone` `extOf` `toneOfExt` `fileStateLook`，型別 `FileState` |
| `motion.ts` | `prefersReducedMotion` `useStepper` `useEntered` `useTyping` `useFramePlayer` `useBeat` `poseStyle` `fadeStyle` `MOVE_EASE` `SPRING_EASE`，型別 `Stepper` `Holds` `Pose` `Fade` `PoseOptions` |
| `scene.tsx` | `Mover` `Place` `Stamp` `EnterMover` `PhaseBar` `ReplayButton` `SceneFrame`，型別 `Phase` `MoverProps` |
| `arrows.tsx` | `ArrowLayer` `ArrowLabel`，型別 `ArrowSpec` `ArrowTone` `SvgLabel` |
| `paths.ts` | `straight` `bezier` `leader` `elbow` `sCurve` `midpoint`，型別 `Pt` |
| `Cursor.tsx` | `Cursor` `TargetRing` |
| `nav.ts` | `DeckStepsContext` `useJumpTo` `useJumpToStep` `usePageOf` |

全部都從 `src/components/demo-kit/index.ts` 匯出。
