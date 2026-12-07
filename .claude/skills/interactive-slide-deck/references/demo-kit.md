# demo-kit、互動元件範例集與主題範本

寫互動頁之前先看這份：大部分的按鈕、狀態、假視窗、對話、動畫都有現成的零件或可以整個複製的元件。

| 東西 | 在哪 | 怎麼用 |
| --- | --- | --- |
| demo-kit 共用零件 | `src/components/demo-kit/`（索引在 `index.ts` 開頭的註解） | `import { … } from '../../components/demo-kit'` |
| 互動元件範例集 | `src/showcase/互動範例/`，`#/showcase/patterns`（30 頁） | **複製檔案**到自己的資料夾，只改資料常數與 `TEXT` |
| 五份主題範本 | `src/showcase/主題範本/<主題>-<名稱>/`，`#/themes/<id>` | `pnpm new-deck --from <id>` 整份複製 |

**不要從 `src/showcase/` import。** 範例與範本之後可能被刪或改，自己的簡報會跟著壞。demo-kit 是共用元件，可以直接 import。

零件與元件的實際長相：`#/showcase/patterns` 第 3–4 頁（`?s=3`、`?s=4`）是「零件盒」，每一塊左上角的名字就是 import 的名字。
下面的 props 以原始碼為準：每一個零件的檔案開頭都有「何時用、何時不要用」與範例。
這份是索引；每個零件的完整 props 與一行範例在專案的 `docs/demo-kit.md`。

## 共通規則

- **`.tsx` 只 export 元件**（`react-refresh` 的 lint 規則）。自己的 hook、常數、查表放 `.ts`
- **依 tone 換色一律查表**：`solidBg` `toneText` `tintBg` `toneBorder` `toneEdge`（`tones.ts`）。`bg-${tone}` 這種拼接不會產生任何 CSS
- **對比**：`solidBg[t]` 上只放 `text-on-accent`；`tintBg[t]` 與 `bg-highlight` 上只放 `text-paper` / `text-muted`；`toneText[t]` 壓在 `ink` 系表面與 `panel` 系表面
- **淡色底不能單獨表達狀態**：配 `border-l-[6px] ${toneEdge[t]}`、實心 Badge、StatusMark 或一個字
- **描邊**：卡片、面板用 `border-frame border-line`（「輕鬆」3px）；小膠囊、小徽章用 `${thinFrame} border-line`（「輕鬆」2px、其他 1px）；
  實心色塊用 `${solidFrame} border-line`（只有「輕鬆」有 2px 墨線，其他 0）
- **計時**：只在 `useEffect` 裡用 `setTimeout` 並清掉，沒有自由跑的 `setInterval`。要「從頭再來」就換 key 重新掛載
- **減少動態效果**：所有 hook 一開始就停在最後一格、不自動播；所有 `animate-*` 變成 `animation: none`（`animate-cover-lift` 直接 `visibility: hidden`）
- **溢出**：稽核抓的是 overflow 不是 visible 的元素。絕對定位的東西往右、往下伸出捲動容器（包括 bare demo 外層的 `overflow-auto`）就會被抓；畫布上的座標都要在寬高之內，要藏就用透明度
- 尺寸都是舞台像素：主文 24、次要 19–22、最小 16
- **畫面上的字不寫死在 JSX 裡**：固定的字收進 `TEXT` 常數，帶數字的句子寫成小函式；學員換題材只改常數。
  demo-kit 零件內建的字（複製、重播、思考中、狀態字…）都有 prop 可以換，對照表在 `docs/demo-kit.md` 的「零件內建的字」
- **等寬字不用自己關連字**：`index.css` 已經對 `code` `kbd` `pre` `samp` `.font-mono` 與整套 `dev` 關掉

## 零件索引

### 色調與描邊（`tones.ts`）

| export | 內容 |
| --- | --- |
| `Tone`、`TONES` | 九支強調色 `acid` `coral` `teal` `blue` `lime` `sky` `violet` `amber` `danger` |
| `solidBg` `toneText` `tintBg` `toneBorder` `toneEdge` | `Record<Tone, string>`：`bg-teal`、`text-teal`、`tint-teal`、`border-teal`、`border-l-teal` |
| `toneVar(t)` | SVG 用，回傳 `var(--color-t)`；也接受 `paper` `muted` `faint` `line` |
| `thinFrame` `solidFrame` | 小東西與實心色塊的描邊寬度（跟著 `--frame-width` 變） |

### 狀態與按鈕

| 零件 | 何時用 | 關鍵 props |
| --- | --- | --- |
| `Badge` | 步驟號碼、小圓點、✓ ✕ 貼紙 | `size`=40、`tone`（強調色、`panel`、`highlight`）、`lift`、`fontSize`、`label` |
| `StatusMark` | 四種狀態圓章：`ok` ✓ 符合（teal）、`no` ✕ 不符合（coral）、`ask` ？ 待確認（amber）、`partly` △ 部分（blue） | `kind`、`size`=36、`word`（true 印預設字、字串印那個字）、`label`（念給螢幕閱讀器的字，`word` 為 true 時也印它）、`pop` 蓋章彈出、`delay`、`danger` |
| `Verdict` | 圓章 + 一句結論的膠囊（建議 20 字內） | `kind`、`size`（`md` / `lg`）、`label`（圓章念的字）、`danger`、`delay` |
| `statusLook` | 自己排版時查狀態的符號、字與色 | `statusLook[kind] = { glyph, word, tone }` |
| `pillClass(active, size)` | 一兩顆散裝的膠囊按鈕 | 回傳 class 字串，已含 `pressable`；`size` `lg`（高 52，整頁唯一要先按的那一顆）/ `md`（高 44，預設）/ `sm`（高 36） |
| `PillGroup` | 3–6 個互斥選項，一排獨立膠囊 | `options`（`{ id, label, note? }[]`，放模組層級）、`value`、`onChange`、`label`（給螢幕閱讀器，必填）、`size` |
| `SegmentedSwitch` | 2–4 個短選項，裝在軌道裡的分段切換 | 同 `PillGroup` |
| `CopyButton` | 一鍵複製畫面上的字 | `text`（必須跟畫面上一字不差）、`what`（螢幕閱讀器念「複製{what}」）、`labels`（畫面上的「複製／已複製」，`{ copy, copied }` 只給要換的）、`size` |
| `writeClipboard(text)` | 自己做複製互動 | 回傳 `Promise<boolean>`，失敗有退路 |

### 標籤與文字（`labels.tsx`）

| 零件 | 何時用 | 關鍵 props |
| --- | --- | --- |
| `SectionLabel` | 區塊上方小標（18px、faint） | 只放在 `panel` / `ink` 系底色上 |
| `Tag` | 一個詞的標記（新增、已修改、前端） | `tone`（強調色、`panel`、`highlight`、`ink`）、`variant`（`solid` / `soft`）、`size` |
| `KeepNames` | 檔名、指令、路徑不從中間斷行 | `text`、`keep` |
| `TailText` | 句尾最後一段不換行，避免單字孤行。**會換行的中文句子都建議包一層** | `text`、`seps`、`limit`=12、`keep`。窄卡片裡最後一段 13–16 字還是掛單字時給 `limit={16}`；上限是「框一行放得下的字數減 2」，超過會整段凸出去。標點不是「，、：」就用 `seps` 加，不要調大 `limit`。預設 12 不改 |

### 畫面

| 零件 | 何時用 | 關鍵 props |
| --- | --- | --- |
| `AppWindow` | 假視窗 | `variant`（`window` / `browser` / `terminal`）、`title`、`url`、`right`、`footer`、`size`、`elevated`、`bodyClassName`。外框 `overflow-hidden`，貼邊的東西會被裁 |
| `WindowDots` | 自己畫標題列時的三顆圓點 | `size` |
| `TermLine` | 終端機的一行，放在 `terminal` 視窗或 `bg-code-bg` 上 | `kind`（`cmd` 自動加 `$ `、`out`、`ok`、`err`、`dim`）、`caret`、`prompt` |
| `UserBubble` / `AiBubble` | 對話：你說的（右、實心 acid）、AI 回的（左、帶頭像） | `AiBubble` 的 `typing` 顯示思考中（`typingLabel` 換字）、`avatar`（`bot` / `mono` / `false`）、`avatarSize`=52。`AiBubble` 寬度上限 `min(100% − (avatarSize + 12)px, max(84%, 560px))`：寬欄（約 670 以上）維持 84%，窄欄用到頭像右邊的全部寬度 |
| `AiAvatar` `MiniBubble` `TypingDots` | 頭像、小螢幕裡的一句話、思考中三個點 | |
| `AskCard` | Agent 停下來問你：允許／先不要 | `value`、`onChoose`（給了才可以按）、`title` `yes` `no`、`size` |
| `PromptCard` | 照原文顯示的提示詞，可複製、可替某幾行做記號（`highlight` 底色＋4px acid 底線；`highlight` 每套主題顏色不同） | `text`、`label`、`where`、`marks`（0 起算的行號）、`copyWhat` `copyLabels`（右上角複製鈕的字，轉給 CopyButton） |
| `CorePromptCard` | 照「目標／上下文／成果」三段寫的提示詞 | `prompt`（`{ goal, context, result }`，值是字串或字串陣列）、`names`、`marks`、`copyWhat` `copyLabels` |
| `PromptParts` | 一段話裡把三個核心各自標色 + 圖例 | `parts`（字串或 `[core, 字串]`）、`legend`、`legendLabel`（圖例前的「三個核心」） |
| `KeyResults` | 「看哪裡：應該長怎樣」打勾清單 | `items`（`{ where, should }[]`）、`label`、`size`（`md` 配角 / `lg` 當主角） |
| `SourceTag` | 行內的「出處」小膠囊 | `label` |
| `promptText()` | 產生複製用的純文字 | 吃 `CorePrompt` 或 `PromptPart[]` |

### 文件與檔案（`doc.tsx`、`files.ts`）

| 零件 | 何時用 |
| --- | --- |
| `FileChip` | 檔名 + 彩色副檔名方塊（依副檔名自動配色，`.env*` 顯示 ENV），`note` 放右邊 |
| `FileTile` | 檔案總管的檔案圖示，`state`：`reading` 讀取中、`new` 新增、`modified` 已修改、`idle`；`statusLabels` 換狀態字（只給要換的，約 5 個中文字內）。`width`=128（約 10 個英數字）；長檔名加大，150 約 `ExpenseList.tsx`、180 約 `useLocalStorage.ts`，同一列給同一個值。不要用 `className="w-[150px]!"` 硬蓋 |
| `TreeRow` / `TreeChildren` | 資料夾樹的一列與子層（L 形連線），`active` 是 `tint-acid` + 6px 左條。`plainName`：`.` 開頭的名字照原樣顯示，不用 DotName 標點 |
| `DotName` `FolderGlyph` | `.env` 這種開頭有點的名字（只在教隱藏檔時用；順帶出現的 `.env.local` 用 TreeRow 的 `plainName`，不然底色看起來像反白選取）、資料夾圖示 |
| `FakeLines` `Marked` | 假文字線條（裝飾）、螢光筆（`marker` utility） |
| `MiniDoc` `MiniTable` `MiniDiff` | 沿著流程移動的小圖示，放在 `Mover` 裡 |
| `extTone` `extOf` `toneOfExt` `fileStateLook` | 副檔名與檔案狀態的查表 |

### 動畫 hook（`motion.ts`）

| hook | 做什麼 |
| --- | --- |
| `useStepper(total, holdMs)` | 掛上去就從 0 自動走到 `total`，回傳 `{ frame, run, playing, go, replay, playFrom }`。減少動態效果時一開始就是 `total` |
| `useFramePlayer(last, holdMs)` | 一開始停在完整的最後一格，`play(from, to)` 才播一段。適合「先看結果，再看過程」 |
| `useTyping(text, msPerChar, enabled)` | 打字機，回傳 `{ shown, done, typing }` |
| `useBeat(times)` | 同一格裡照時間一步一步走。**`times` 必須是模組層級常數**，否則計時會一直重來 |
| `useEntered()` | 掛上去兩幀後才 `true`，讓 transition 有起點 |
| `poseStyle` `fadeStyle` `MOVE_EASE` `SPRING_EASE` `prefersReducedMotion` | 位置、淡入淡出換算成 style |

`holdMs` 這類陣列也放模組層級。

### 概念動畫舞台（`scene.tsx`）、箭頭（`arrows.tsx`、`paths.ts`）、游標（`Cursor.tsx`）

| 零件 | 何時用 |
| --- | --- |
| `SceneFrame` | 概念動畫的整個框：上面 `PhaseBar`、中間固定座標的畫布（`role="img"`，**不要在裡面放可以按的按鈕**）、下面一行字幕。`width`×`height` 是畫布的座標框，有一行導言時建議不超過 1780×630（扣掉 PhaseBar 與字幕列）。`replayLabel`、`phasesLabel` 轉給 PhaseBar |
| `PhaseBar` `ReplayButton` | 「1 讀檔 → 2 改寫 → 3 回報」階段膠囊與 ↻ 重播，也可以單獨用。重播鈕的字：ReplayButton 給 `label`，PhaseBar／SceneFrame 給 `replayLabel` |
| `Mover` `EnterMover` `Place` `Stamp` | 畫布上會移動的、進場就動的、不動的、蓋章的東西。東西一直掛著、只換 `pose`，座標寫常數不量 DOM |
| `ArrowLayer` `ArrowLabel` | 疊在畫布上的 SVG 箭頭層（`arrows` 每條給 `d`、`tone`、`style`、`draw`）與箭頭旁的膠囊 |
| `straight` `bezier` `leader` `elbow` `sCurve` `midpoint` | 產生箭頭的 SVG 路徑 |
| `Cursor` `TargetRing` | 假游標；把要點的元素框起來 + 游標 + 「點這裡」。`TargetRing` 上方要留 40px，不要貼著 `overflow-hidden` 的頂端 |

### 導覽（`nav.ts`）

同一份簡報裡的跳頁（議程卡、決策樹「回去看」、總結頁連回細節頁）**寫頁的 `id`，不寫頁碼**：

| export | 做什麼 |
| --- | --- |
| `useJumpToStep()` | 回傳 `(id) => void`：跳到那一頁。找不到（那一頁被刪了）就什麼都不做 |
| `usePageOf()` | 回傳 `(id) => number`：那一頁現在是第幾頁（1 起算），被刪掉回傳 0。按鈕上寫「看第 N 頁」、或 0 時把按鈕藏起來 |
| `DeckStepsContext` | 每一頁的 `id`（照順序）。`SlideTemplate` 自動提供，demo 不用接 |
| `useJumpTo()` | 舊寫法：回傳 `(page) => void`，跳到第幾頁。頁序一變就跳錯，新寫的不要用 |

都只改 `?s=`、保留 `?theme=`，也不會塞滿上一頁紀錄。實例：範例集的 `c-decision.tsx`、專業範本第 2 頁的「看依據」。

## 互動元件範例集（`#/showcase/patterns`）

頁序來自 `src/showcase/互動範例/gallery-order.ts`，目錄頁也讀同一份，增刪頁面時以它為準。目前：

| 頁 | 分組 | 元件（檔案） |
| --- | --- | --- |
| 1–2 | 封面、目錄 | |
| 3–4 | 零件盒 | demo-kit 的狀態與按鈕、畫面零件（`kit-demos.tsx`） |
| 5–10 | A 對話與 Agent | `ChatPlayground`（`a-chat-playground.tsx`）、`ComposerWalkthrough`（`a-composer-walkthrough.tsx`）、`AgentRunSimulator`（`a-agent-run.tsx`）、`PermissionFlow`（`a-permission-flow.tsx`）、`StepScreenPlayer`（`a-step-player.tsx`） |
| 11–17 | B 提示詞與檢查 | `PromptBuilder`（`b-prompt-builder.tsx`）、`PromptRecipeCard`（`b-prompt-recipe.tsx`，**連同 `b-recipe-store.ts` 一起複製**）、`IssueSpotter`（`b-issue-spotter.tsx`）、`OutputSpotlight`（`b-output-spotlight.tsx`）、`ClarifyingQuestions`（`b-clarifying.tsx`）、`RepeatRunCompare`（`b-repeat-run.tsx`） |
| 18–23 | C 流程與動畫 | `MorphStoryboard`（`c-morph.tsx`）、`PipelineTrack`（`c-pipeline.tsx`）、`DecisionTreeWalker`（`c-decision.tsx`）、`PathDriftBoard`（`c-drift.tsx`）、`ContextBudgetGrid`（`c-context.tsx`） |
| 24–30 | D 測驗與比較 | `ConnectMatchQuiz`（`d-connect-match.tsx`）、`SortBuckets`（`d-sort-buckets.tsx`）、`DoneChecklist`（`d-done-checklist.tsx`）、`ClickReveal`（`d-click-reveal.tsx`）、`CaseExplorer`（`d-case-explorer.tsx`）、`OptionCompare`（`d-option-compare.tsx`） |

每組第一頁是分組封面（標題＋素材），之後一頁一個元件，順序跟上表一樣。每一頁的導言寫成「元件名稱（檔名）：適合的時機」。

### 範例檔的寫法（22 個元件檔都一樣）

檔案開頭的註解固定四段，複製之前先讀：

| 段落 | 內容 |
| --- | --- |
| 用途 | 什麼時候用這個元件、它解決什麼 |
| 容量 | 最多幾項、每項幾個字（上限都塞滿過、五套主題跑過稽核與點擊）。例如 `ClickReveal` 2–3 張卡、`DoneChecklist` 4–7 列且終端機最多 6 行 |
| 要改的常數 | 學員要動的常數名稱 |
| 依賴 | 只 import demo-kit，還是要連同同資料夾的檔案一起複製（例如 `b-prompt-recipe.tsx` 要帶 `b-recipe-store.ts`） |
| 給講者的操作（畫面上不寫） | 有的話才寫：「先讓台下猜再點」這類只給講者看的說明 |

資料區的慣例：

- **`TEXT`**：畫面上固定的字（句子、按鈕、標籤、單位、回饋句）。帶數字的句子是小函式（`TEXT.progress(done, total)`），只改反引號裡的字
- **具名常數**：跟題材有關的字放 `INTRO`、`HINT`、`TITLE`、`EXAMPLE` 這類常數；`INTRO`、`HINT` 給空字串就整行不顯示
- **版面跟著資料長度走**：欄數、列數由資料筆數算出來（`STATION_COLUMNS`、`GRID_COLS`、`TABLE_GRID`、`MATRIX_COLUMNS`），改筆數不用改 class
- 只有 `aria-label` 與內部 key 還寫在 JSX 裡；給講者的操作提示不投在畫面上

自己寫新元件也照這個寫法。
「我想表達○○，該用哪個元件」的決策表，以及主題範本裡可以單獨複製的互動頁，在 deck-guide 的 `references/patterns.md`。

複製一個元件：

1. 把那個檔案（與它 import 的同資料夾檔案）複製到自己的簡報資料夾
2. 檔案裡 `../../components/…` 的相對路徑：放在 `src/decks/<名稱>/` 不用改（一樣是兩層）
3. 在自己的 `slides.ts` import 它，給 `{ kind: 'demo', render: 元件, bare: true }`
4. 只改資料常數與 `TEXT`，字數照開頭「容量」那一段；改完五套主題都點過按鈕再跑一次稽核，再看一次截圖（行尾孤字稽核抓不到）

範例集的互動手法參考自另一門課程的簡報專案，只移植了寫法；色票翻譯成本專案的 token，**沒有搬任何圖片**。
自己寫新元件時也照這個原則：圖示用 inline SVG 或文字，需要素材只用 `src/assets/svg/` 的 12 個（墊 `bg-asset-plate`）。

## 五份主題範本（`#/themes/<id>`）

| id | 資料夾 | 內容 | 頁數 |
| --- | --- | --- | --- |
| `evolve` | `進化-我的AI開發工作流` | 我的 AI 開發工作流：導入前後、工作流、提示詞、Agent 實作、檢查清單 | 9 |
| `pro` | `專業-專題提案` | 專題提案：問題、目標、架構、時程、預算、風險 | 10 |
| `casual` | `輕鬆-學習心得` | 30 天 AI 學習心得：歷程、踩坑、好用提示詞、小測驗 | 10 |
| `dev` | `開發者-技術分享` | Lightning Talk：終端機、程式碼導覽、架構與效能數字 | 9 |
| `paper` | `紙本-讀書會導讀` | 讀書會導讀：章節脈絡、核心概念、引文與討論題 | 9 |

**畫面上的每一個字都在 `slides.ts` 或資料檔**，`demos.tsx`、`diagrams.tsx` 只管怎麼畫：

| id | 資料檔 | 只管畫的檔案 |
| --- | --- | --- |
| `evolve` | `demo-data.ts` | `demos.tsx` `diagrams.tsx` `agent-run.ts` |
| `pro` | `proposal-data.ts` | `demos.tsx` `diagrams.tsx` `glyphs.tsx` `look.ts` |
| `casual` | `content.ts` | `demos.tsx` `diagrams.tsx` `curve.ts` |
| `dev` | `talk-data.ts` | `demos.tsx` `diagrams.tsx` `code-theme.ts` |
| `paper` | `book.ts` | `demos.tsx` `diagrams.tsx` |

- 資料檔照頁分段（「第 N 頁用到」），每一段寫了容量，都在五套主題下塞滿驗過；帶數字的句子是小函式
- 每一份的 `slides.ts` 開頭都寫了：適合什麼場合、`pnpm new-deck` 怎麼用（手動複製會漏改 `../../../`）、哪些字在 `slides.ts` 哪些在資料檔、哪幾頁可以刪與要一起拿掉的 import、換主題；用到 `language: 'markdown'` 的四份（開發者以外）另外寫了 `*` 陷阱，進化、專業、輕鬆三份還寫了 4:3 投影機的提醒
- 第一頁的頁名是「開場」（專業是「提案」），署名在 `byline`（進化、開發者、紙本）或資料檔的 `COVER`（專業、輕鬆）
- 專業範本第 2 頁的跳頁按鈕寫的是頁的 `id`（`useJumpToStep` + `usePageOf`），刪頁、調頁序不用改
- demo-kit 內建的通用字（`CopyButton` 的「複製／已複製」、`FileTile` 的狀態字、重播鈕的「重播」、`StatusMark` 念給螢幕閱讀器的字）有預設值，不給 prop 就照舊。要換說法而資料檔還沒有對應的常數：在資料檔加一個，再到 `demos.tsx` 呼叫那個零件的地方接上 prop（`labels`、`statusLabels`、`replayLabel`、`label`）。完整對照表在 `docs/demo-kit.md` 的「零件內建的字」

改範本時守住這條規則：新增的字放資料檔，不寫進 `.tsx`。
範本的外觀雖然是為某一套主題設計的，但五份在五套主題下都驗過溢出與對比，`--from` 與 `--theme` 可以自由組合。
