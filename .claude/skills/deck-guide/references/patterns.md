# 我想表達…該用什麼

學員說「我想讓台下猜一下」「我想比較兩種做法」時，先查第一部分的決策表，
再到範例集或範本把那一頁打開給學員看，確定是他要的，最後照第五部分複製。

## 頁碼的寫法

這份文件用簡寫標出每個元件在哪裡看：

| 簡寫 | 網址 | 總頁數 |
| --- | --- | --- |
| 範例集 p6 | `<網址>#/showcase/patterns?s=6` | 30 |
| 版型 p10 | `<網址>#/showcase/layouts?s=10` | 11 |
| 進化 p5 | `<網址>#/themes/evolve?s=5` | 9 |
| 專業 p7 | `<網址>#/themes/pro?s=7` | 10 |
| 輕鬆 p8 | `<網址>#/themes/casual?s=8` | 10 |
| 開發者 p4 | `<網址>#/themes/dev?s=4` | 9 |
| 紙本 p5 | `<網址>#/themes/paper?s=5` | 9 |

- 範例集的頁碼照 `src/showcase/互動範例/gallery-order.ts` 的順序算：1 封面、2 目錄、3～4 零件盒、
  5～10 A 組、11～17 B 組、18～23 C 組、24～30 D 組（每組第一頁是組封面）。範例集增刪頁面後，
  第 2 頁的目錄會自動更新，這份文件的頁碼要照同一個順序重算。
- 範例集第 2 頁的目錄可以點元件名稱直接跳過去；每一頁導言的開頭就是「元件名（檔名）」。
- 範本的頁碼照各自 `slides.ts` 的 `steps` 順序算（第四部分與 `outlines.md` 最後一節）。
- 給學員看的時候可以加 `&theme=<主題>`，用他選的主題看長相。

---

## 一、決策表

| 學員說 | 建議 | 怎麼選 |
| --- | --- | --- |
| 「我想比較兩種做法」「以前 vs 現在」 | `split`、`table`、CaseExplorer（範例集 p29）、BeforeAfterDemo（進化 p2） | 兩段文字並排用 `split`；三組以上的對照用 `table`；要先演出錯的做法出了什麼事、再切到對的做法，用 CaseExplorer；三到五組「以前 → 現在」成對卡用 BeforeAfterDemo |
| 「這幾個選項該選哪個」 | OptionCompare（範例集 p30）、`table` | 答案要看台下在意什麼，用 OptionCompare 讓他們選條件；只是列出差異用 `table` |
| 「一步一步帶大家操作」（安裝、第一次啟動） | StepScreenPlayer（範例集 p10）、ComposerWalkthrough（範例集 p7）、`code` | 終端機加瀏覽器、要照順序按的用 StepScreenPlayer；輸入框裡打 `@`、`/` 的操作用 ComposerWalkthrough；只是列指令用 `code` |
| 「我想講一個流程」 | `diagram`、PipelineTrack（範例集 p20）、AnswerFlowDemo（專業 p6） | 結構不會動的用 `diagram` 手繪（例子：進化 p3 的 WorkflowDiagram、開發者 p6 的 PipelineDiagram）；同一件東西每一站都會變樣子，用 PipelineTrack；同一條流程想換兩個案例各走一次，用 AnswerFlowDemo |
| 「什麼情況該用哪一招」 | DecisionTreeWalker（範例集 p21）、`table` | 判斷有先後順序（先問 A，答「否」再問 B）用 DecisionTreeWalker；只是對照表用 `table` |
| 「我想讓台下選、表態」 | SortBuckets（範例集 p26）、OptionCompare（範例集 p30）、QuizDemo（輕鬆 p8） | 二選一的判斷題用 SortBuckets（項目預設畫成檔名；不是檔名的句子、名詞給 `kind: 'text'`）；「你用哪一個」點欄位找自己用 OptionCompare 的對照表；有標準答案的單選題用 QuizDemo |
| 「我想讓台下抓錯」 | IssueSpotter（範例集 p14）、ConnectMatchQuiz（範例集 p25） | 一份 AI 產出裡藏了幾個問題，用 IssueSpotter；好幾個症狀對到少數幾個原因，用 ConnectMatchQuiz |
| 「我想指出這份成果好在哪」 | OutputSpotlight（範例集 p15） | 一處一處框起來，右邊說明來源寫什麼、成品寫什麼、為什麼算對 |
| 「來個互動練習、小測驗」 | QuizDemo（輕鬆 p8）、ConnectMatchQuiz（範例集 p25）、SortBuckets（範例集 p26）、PromptCheck（紙本 p7） | 單選題用 QuizDemo；連連看用 ConnectMatchQuiz；分兩邊用 SortBuckets（項目不是檔名時給 `kind: 'text'`，不然每一項前面都有檔案圖示）；「少了哪一段會怎樣」的開關練習用 PromptCheck |
| 「我想製造一點懸念」「先讓大家猜」 | ClickReveal（範例集 p28）、PitfallsDemo（輕鬆 p4）、DiscussionDeck（紙本 p8） | 數字有反差（2 天變 3 小時）用 ClickReveal；問題在正面、答案在背面的翻牌用 PitfallsDemo；討論題一題一題揭曉用 DiscussionDeck |
| 「這個概念很抽象，想讓它動起來」 | MorphStoryboard（範例集 p19）、ContextBudgetGrid（範例集 p23）、PathDriftBoard（範例集 p22）、RepeatRunCompare（範例集 p17） | 概念很多、想從全貌收斂到重點，用 MorphStoryboard；講上下文會被擠掉，用 ContextBudgetGrid；講 AI 每次不一樣、步驟越多越偏，用 PathDriftBoard；講「要精準就請 AI 寫程式算」，用 RepeatRunCompare |
| 「我想示範跟 AI 對話」 | ChatPlayground（範例集 p6）、ClarifyingQuestions（範例集 p16） | 問一句、看它怎麼回，用 ChatPlayground；示範 AI 先問清楚再動手，用 ClarifyingQuestions |
| 「我想講 Agent 怎麼工作、權限」 | AgentRunSimulator（範例集 p8）、PermissionFlow（範例集 p9）、AgentRunDemo（進化 p5） | 少一個權限就一直卡住，用 AgentRunSimulator；讀了哪些檔、改檔前先問你，用 PermissionFlow；「AI 列完計畫停下來，我按允許才動手」的終端機播放，用 AgentRunDemo |
| 「我想展示數字、成果」 | `table`、ResultsDemo（進化 p8）、ClickReveal（範例集 p28）、CostCard（開發者 p2 右半）、ProblemStatsDemo（專業 p3 右半）、PerfDemo（開發者 p8）、BudgetDiagram（專業 p8 右半） | 多個指標並列用 `table`；幾件工作導入前後的時間（舊的劃掉、新的大字）用 ResultsDemo；一個前後反差的數字用 ClickReveal；一個大數字加組成清單用 CostCard；一個大數字加分類拆解、點分類看前三題用 ProblemStatsDemo；前後對照的長條圖用 PerfDemo；佔比用 BudgetDiagram 的圓環圖 |
| 「我想展示程式碼」 | `code`、`split`（`code` + `points`）、CodeTour（開發者 p7）、SpecMapDemo（開發者 p5） | 要逐行讀的用 `code`，用 `highlightLines` 標重點、多個檔案自動變分頁；左邊程式碼、右邊說明用 `split`；大字程式碼、點右邊一段說明就標出對應的行，用 CodeTour；「我寫的規格對到 AI 寫的哪幾行」用 SpecMapDemo |
| 「我想現場跑指令」 | TerminalDemo（開發者 p4）、demo-kit 的 `AppWindow` + `TermLine`（範例集 p4） | 選一個指令、終端機逐行跑、右邊看寫出了什麼檔，用 TerminalDemo；只要一個假終端機畫面，用 demo-kit 零件自己組 |
| 「給台下一段提示詞，讓他們複製」 | PromptRecipeCard（範例集 p13）、PromptBuilder（範例集 p12）、PromptsDemo（輕鬆 p5）、PromptCompareDemo（進化 p4）、demo-kit 的 `PromptCard`（範例集 p4） | 一則照著貼的提示詞加預期成果，用 PromptRecipeCard；教提示詞要有哪幾段、看它一段一段長出來，用 PromptBuilder；三段常用提示詞並排，用 PromptsDemo；同一個需求三種寫法對照，用 PromptCompareDemo；只要一張可複製的卡，用 `PromptCard` |
| 「交付前的檢查清單」 | DoneChecklist（範例集 p27）、ShipChecklistDemo（進化 p6） | 要切換「驗收」與「準備步驟」兩種用法、右邊跟著長出資料夾樹，用 DoneChecklist；一張清單加進度環、勾完才出現結論，用 ShipChecklistDemo |
| 「時間軸、時程、里程碑」 | TimelineDemo（專業 p7）、TimelineDemo（輕鬆 p3）、`table` | 正式的週次甘特圖、點里程碑看交付物，用專業範本的；四週學習歷程加一條信心曲線，用輕鬆範本的；兩個元件同名，複製時看清楚是哪一份範本 |
| 「結論先講」「請台下做決定」 | SummaryDemo（專業 p2）、DecisionDemo（專業 p10）、`title` | 三張結論卡、每張可以跳到佐證頁，用 SummaryDemo；最後一頁兩張並排的決議卡，用 DecisionDemo；請求一句話講完，用 `title` |
| 「風險與對策」 | RiskDemo（專業 p9）、`table` | 想切換「執行對策前／後」看等級降下來，用 RiskDemo；只列出來用 `table` |
| 「引用書中的句子」 | QuoteCarousel（紙本 p3） | 大字引言卡，最多 4 句可以切換，附出處與導讀筆記 |
| 「封面想要有點個性」 | `title`、ProCoverDemo（專業 p1）、CoverDemo（輕鬆 p1）、BookCover（紙本 p1 右半） | 大多數情況用 `title`（署名寫在 `byline`）；左邊大標、右邊一欄提案資訊的正式封面用 ProCoverDemo；便利貼彈進來的封面用 CoverDemo；讀書會的書封用 BookCover |
| 「最後一頁 Q&A、下次見」 | `title`、QaCard（開發者 p9 右半）、ThanksDemo（輕鬆 p10）、NextMeeting（紙本 p9 右半） | 一句話收尾用 `title`；附程式碼網址可以一鍵複製，用 QaCard（沒有網址時 `TALK.repo` 留空字串，那一塊會自己消失）；跟封面呼應的便利貼謝謝頁用 ThanksDemo；下次聚會的日期地點，用 NextMeeting |
| 「我想放截圖或照片」 | `title` 的 `image`、`demo` 裡放 `<img>` | 封面用 `title` 的 `image: { src, alt }`；其他頁寫一個 demo 元件放 `<img>`，檔案放 `src/decks/<資料夾>/images/` |

---

## 二、九種版型速查

以 `src/types/slide.ts` 的 `SlideBody` 為準，實例在版型示範。

| 版型 | 一句話 | 什麼時候用 | 在哪裡看 | 主要欄位 |
| --- | --- | --- | --- | --- |
| `title` | 封面、章節頁 | 開場、換段落、最後一頁的請求或謝謝 | 版型 p1 | `kicker`、`heading`、`lead`（字串或字串陣列，陣列會分段）、`byline`（署名：講者・場合・日期，釘在文字欄底部、字小一階）、`assetId` 或 `image`（二選一） |
| `points` | 重點條列 | 3～5 個重點，每點一句、補充放 `note` | 版型 p8 右欄、p11 | `heading`、`items[]`：`text`、`note`、`href`、`accent` |
| `demo` | 內嵌的 React 互動元件 | 所有互動頁，範例集與範本的元件都是放在這裡 | 版型 p2～p4 | `render`、`caption`、`bare`（不要外框面板）、`bleed`（鋪滿 1920×920，要搭配 `bare`） |
| `html` | 原生 HTML／CSS，跑在 sandbox iframe | 示範一段網頁原始碼跑起來的樣子 | 版型 p5 左半 | `html`、`css`、`caption`。色票變數已經注入，寫法是 `var(--acid)`，不是 `var(--color-acid)` |
| `diagram` | 手繪 SVG 圖解 | 流程、架構、關係這種結構不會動的東西 | 版型 p6 | `render`、`caption` |
| `code` | 程式碼 | 真的要台下逐行讀的程式碼 | 版型 p7 | `blocks[]`：`language`、`code`、`filename`、`highlightLines`（1 起算）。多個 block 自動變分頁。Java 沒有內建語法：借 `cpp` 的語法色、`filename` 寫 `.java`（例如 `Main.java`），分頁標籤就會顯示檔名 |
| `split` | 左右分割，可以巢狀 | 左圖右文、左碼右說明、左表右圖 | 版型 p8（p5 也是） | `left`、`right`（都是 `SlideBody`）、`ratio`：`1:1`（預設）`3:2` `2:3` `2:1` `1:2` |
| `assets` | 素材展示牆 | 展示專案的 12 個 SVG 素材 | 版型 p9 | `heading`、`items[]`：`id`、`label`、`note` |
| `table` | 表格 | 多個指標、前後對照、分類整理 | 版型 p10 | `heading`、`columns`、`rows`（儲存格是字串或 `{ text, note, href, accent, mono }`）、`note` |

- `code` 的 `language`：`html` `css` `javascript` `typescript` `jsx` `tsx` `json` `markdown` `yaml` `python` `c` `cpp` `go` `rust` `sql` `kotlin` `swift` `bash`（`bash` 沒有語法色，純文字顯示）。
  不在清單裡的語言借一個語法相近的，`filename` 寫真正的副檔名：Java 借 `cpp`、`filename` 寫 `.java`；不要語法色就用 `bash`。
  字級跟著行數走：14 行以內 22px（有一行放不下就退回 20px）、15～16 行 20px、17～22 行 18px、再多 17px。
- `points` 與 `table` 的 `accent`：`acid` `coral` `teal` `blue` `lime` `sky` `violet` `amber`。名字是角色不是色相，每套主題的 `acid` 顏色都不一樣。
- `table` 儲存格的 `accent` 不只換色，還會放大一階、加粗（26px；`mono` 的 22px）。只給「這一格是重點」的那一格：
  概念名稱、對照表裡的新做法、KPI 的目標值。不要整欄長句都加，窄欄的長句放大之後會擠。
- `points` 放在 `split` 的一欄裡時，卡片會平分整欄的高度、內容垂直置中，底部跟另一欄對齊；整頁的 `points` 照內容高度往上排。
  這時另一欄不要給 `caption`（那一欄的面板會比條列短一截），條列 3～4 點最好看。
- 每一頁還有 `id`（同一份簡報內不能重複，跳頁按鈕也靠它）、`title`（頁首）、`description`（導言，可省略）。

---

## 三、互動元件範例集

範例集的每個元件都是**一個獨立的檔案**，放在 `src/showcase/互動範例/`，只 import React、
`src/components/demo-kit`（共用零件）與少數共用元件。要用哪一個就把那個檔案複製到自己的簡報資料夾，
只改檔案上面「資料」那一段（步驟見第五部分）。

### 每個檔都照同一個格式寫

檔案開頭的註解固定有這幾段，複製之前先讀：

| 段落 | 寫什麼 |
| --- | --- |
| 用途 | 什麼時候用、畫面上會發生什麼事 |
| 容量 | 最多幾項、每項幾個字。是實際塞滿、五套主題都跑過稽核（包括點完每一顆按鈕之後）的上限，超過就會溢出 |
| 要改的常數 | 跟題材有關的資料常數；畫面上其他固定的字在哪裡 |
| 依賴 | 除了 demo-kit 還要帶什麼（大多數是「整個檔案複製過去就能用」） |
| 給講者的操作（畫面上不寫） | 怎麼點、哪裡可以再點一次取消。有些元件才有 |

資料段的寫法：

- **題材的字**放在具名常數：`CARDS`、`QUESTIONS`、`INTRO`、`HINT`、`TITLE`、`EXAMPLE`…，下面表格的「要改的常數」就是這些。
- **畫面上固定的字**（按鈕、標籤、小標、回饋句型、單位）集中在每個檔都有的 `TEXT` 常數。要換說法就改 `TEXT`，不用進版面的程式。
- 帶數字的句子寫成小函式，例如 DecisionTreeWalker 的 `jump: (page: number) => \`看第 ${page} 頁\``：
  只改反引號裡 `${…}` 以外的字，`${…}` 是程式帶進來的值。
- 「給台下看的一句」改成空字串就整行不顯示：ClickReveal 的 `INTRO`（連同前面的標籤一起消失，卡片往上長）、
  SortBuckets 與 RepeatRunCompare 的 `HINT`、PromptBuilder 的 `TEXT.topNote`。
- 講者的操作說明只寫在檔頭，不投在畫面上。用的時候 `slides.ts` 那一頁的導言也不要重寫一次（見第五部分的範例）。

依賴：只有兩個元件除了 demo-kit 還要別的東西。ChatPlayground 另外 import `src/components/CodeBlock` 與 `src/types/slide` 的型別，
這兩個是共用的，不用複製、路徑也不用改；PromptRecipeCard 要連同 `b-recipe-store.ts` 一起複製。其他元件都是一個檔案就夠。

### 零件盒（範例集 p3～p4）

不是要複製的元件，是 demo-kit 的零件長什麼樣子。直接 `import { … } from '../../components/demo-kit'` 來用；
每一頁最上面有一行完整的 import 可以一鍵複製。

| 頁 | 看得到的零件 |
| --- | --- |
| 範例集 p3 | `StatusMark`、`Verdict`、`PillGroup`、`SegmentedSwitch`、`Badge`、`Tag`、`CopyButton`、`FileChip` |
| 範例集 p4 | `AppWindow`（browser、terminal、window 三種）、`UserBubble`、`AiBubble`、`AskCard`、`TermLine`、`FileTile`、`CorePromptCard`、`PromptCard`、`KeyResults` |

完整清單與一句話說明在 `src/components/demo-kit/index.ts` 的開頭註解；每個零件的 props 與範例在 `docs/demo-kit.md`。

### A 組：對話與 Agent（範例集 p5 是組封面）

| 元件 | 頁 | 適合講什麼 | 複製哪個檔 | 要改的常數 | 容量 |
| --- | --- | --- | --- | --- | --- |
| ChatPlayground | p6 | 問 AI 一句、看它怎麼回，回覆一段一段串流出來 | `a-chat-playground.tsx` | `CHAT_PROMPTS`、`CHAT_TIPS` | 題目 2～4 題（膠囊約 7 字）；右欄提示卡 2～4 張（標題約 9 字、說明約 22 字）；回覆約 6～8 行字加一段 4 行程式碼，程式碼每行 60 字元內 |
| ComposerWalkthrough | p7 | 在輸入框用 `@` 指定檔案、用 `/` 叫出指令 | `a-composer-walkthrough.tsx` | `COMPOSER_MODES` | 輸入方式 2～4 種；資料夾樹 9 列、跳出來的清單 5 列；需求約 30 字、回覆正文約 60 字或 3 項清單 |
| AgentRunSimulator | p8 | Agent 少了執行指令的權限，就得一直停下來等你 | `a-agent-run.tsx` | `RUN_TASK`、`RUN_STATIONS`、`RUN_SEGMENTS` | 5～8 站（欄寬照站數平分）；站名約 6 字；說明 7 站時約 10 字、8 站時約 9 字；下面那一條最多兩行（約 50 字） |
| PermissionFlow | p9 | Agent 讀了哪些檔、改檔前怎麼停下來問你，三種權限模式 | `a-permission-flow.tsx` | `PERMISSION_FOLDER`、`PERMISSION_TREE`、`PERMISSION_TASK`、`PERMISSION_MODES`、`FILE_TAGS` | 檔案樹 12 列（含 Agent 新增的那個檔）；讀檔 2～5 個；回覆約 40 字、計畫 3 項；權限模式固定三種，只能改字 |
| StepScreenPlayer | p10 | 照順序帶操作：左邊步驟、右邊終端機與瀏覽器畫面 | `a-step-player.tsx` | `PLAYER_TITLE`、`PLAYER_FRAMES`、`PLAYER_BROWSER` | 3～5 步（名稱約 9 字、補充約 14 字）；終端機累積約 15 行（含選項）；下面的說明一句約 34 字 |

### B 組：提示詞與檢查（範例集 p11 是組封面）

| 元件 | 頁 | 適合講什麼 | 複製哪個檔 | 要改的常數 | 容量 |
| --- | --- | --- | --- | --- | --- |
| PromptBuilder | p12 | 提示詞的三個核心（目標、上下文、驗收），看它一段一段長出來 | `b-prompt-builder.tsx` | `SCENARIOS`、`STOP_LINE`、`PART`、`MISSING_SAY`、`ALL_DONE` | 情境 1～3 個；每個情境目標 2 個、上下文最多 5 個、驗收最多 3 個；按鈕字約 8 字，放進提示詞的句子約 36 字（一行） |
| PromptRecipeCard | p13 | 一則照著貼的提示詞，旁邊附預期成果，還有改寫練習 | `b-prompt-recipe.tsx` **與 `b-recipe-store.ts`** | `RECIPES`、`ASK_LINE`、`KEY_RESULTS`、`REPLY`、`REWRITE_TIP`、`ADDED_LINES`、`REWRITES`（工具清單在 store 的 `RECIPE_TOOLS`） | 一頁一則提示詞（三段合計約 8 行）；關鍵成果 3 項；預期成果的表格 4 列；改寫練習每一類 2 項 |
| IssueSpotter | p14 | AI 的產出看起來很完整，問題藏在哪幾處 | `b-issue-spotter.tsx` | `PROMPT`、`AI_SAYS`、`FILE_NAME`、`CODE`、`ISSUES` | 程式碼 13 行內；問題 2～4 個（說明、補法各約 30 字）；壞提示詞一行約 14 字 |
| OutputSpotlight | p15 | 一處一處指出成果的關鍵，說明為什麼這樣算對 | `b-output-spotlight.tsx` | `TABLE`、`DOC` | 表格 2～3 欄 × 2～4 列（每格約 12 字）；文件 2～3 段（每段 3 行內）；關鍵處固定 3 處 |
| ClarifyingQuestions | p16 | AI 動手前先列出要你決定的事，答完才開始 | `b-clarifying.tsx` | `WINDOW_TITLE`、`INTRO`、`CONDITIONS`、`CHOICES`、`QUESTIONS`、`WAITING`、`READY`、`NO_PICK` | 比較表 2～3 列 × 2～3 欄（每格約 10 字）；問題 1～3 題、每題選項 2～3 個（題目約 16 字、選項約 12 字） |
| RepeatRunCompare | p17 | 同一題問幾次：直接問 AI 會飄，讓 AI 寫程式算每次都一樣 | `b-repeat-run.tsx` | `FILE_NAME`、`TOTAL_LINES`、`LOG`、`QUESTION`、`AI_ANSWERS`、`CODE`、`UNIT`、`CONCLUSION`、`HINT` | 紀錄 8 行（每行約 28 個英數字）；問題一行約 14 字；兩張卡各留最近 4 次；畫面上的「示意」要留著 |

- PromptRecipeCard 的「你用哪一種 AI 工具」是整份簡報共用的狀態（放在 `b-recipe-store.ts`），
  同一份簡報裡放好幾頁 PromptRecipeCard，切一次、每一頁都跟著換。
- RepeatRunCompare 兩邊各按過 `REVEAL_AFTER`（預設 2）次以上，下面的結論才會出現。

### C 組：流程與動畫（範例集 p18 是組封面）

| 元件 | 頁 | 適合講什麼 | 複製哪個檔 | 要改的常數 | 容量 |
| --- | --- | --- | --- | --- | --- |
| MorphStoryboard | p19 | 同一批卡片從總表收斂成重點、排進流程，看得出誰去了哪裡 | `c-morph.tsx` | `GROUPS`、`ABILITIES`、`PHASES`、`KEY_BOXES`、`TASK`、`FLOW`、`FLOW_GROUPS`、`FOCUS` | 卡片固定 12 張（名稱 6 字、說明 30 字）；重點框 3 個、一框最多 2 張；流程最多 6 步；聚焦 3 張 |
| PipelineTrack | p20 | 一件工作沿著流程走，每一站變一個樣子 | `c-pipeline.tsx` | `EXAMPLE`、`WHO`、`SEGMENTS`、`STATIONS`、`CHECKPOINT`、`LOOP`、`START`、`HOLD`、`SAMPLE` | 5～9 站（欄寬照站數平分；站數改了 `HOLD` 要跟著改）；分段 2～4 段；站名 4 字；說明一行約 22 字；提醒 2～3 條、每條 18 字 |
| DecisionTreeWalker | p21 | 「這種情況該用哪一招」，沿著是／否走到答案 | `c-decision.tsx` | `QUESTIONS`、`RESULTS`、`SCENARIOS` | 判斷題 2～4 題，招式比判斷題多一個（最多 5 招）；情境最多 5 個（約 14 字）；題目約 16 字、招式名稱約 9 字；階梯型的樹（每題答「是」就停） |
| PathDriftBoard | p22 | AI 每次不一樣、步驟越多越偏 | `c-drift.tsx` | `PROMPTS`、`TASKS`、`BANNER`、`BANNER_WAIT`、`MODES`（`JITTER` 是寫死的晃動量，不要改成亂數） | 問法固定 2 種、各跑 3 次；任務 3 件、每件 1～6 步；成果 12 字、步驟名稱 6 字、偏差 12 字；講清楚的提示詞 3 行（約 54 字） |
| ContextBudgetGrid | p23 | 上下文視窗會被塞滿，最早的規則被擠掉 | `c-context.tsx` | `KINDS`、`ADDS`、`START`、`RULE`、`MEMORY_FILE` | 格子固定 40 格；格子種類 4 種、按鈕 3 顆；`START` 建議 10～20 格；`RULE` 約 30 字元（一行）；右下角的「示意」要留著 |

DecisionTreeWalker 的 `RESULTS` 每一招可以給 `step`：寫**自己這份簡報**某一頁的 `id`（`slides.ts` 裡 step 的 id），
走到這一招時左下角多一顆「看第 N 頁」的按鈕。頁碼是畫面渲染時用 `usePageOf` 照目前的頁序換算、按下去用 `useJumpToStep` 跳，
刪頁、調頁序之後還是對的；那一頁被刪掉，按鈕自己消失。範例集裡寫的是範例集自己的頁 id（`c-context-budget-grid`），
複製到自己的簡報後那個 id 不存在、按鈕不會出現：改成自己那一頁的 id，或把 `step` 拿掉。

### D 組：測驗、揭曉與比較（範例集 p24 是組封面）

| 元件 | 頁 | 適合講什麼 | 複製哪個檔 | 要改的常數 | 容量 |
| --- | --- | --- | --- | --- | --- |
| ConnectMatchQuiz | p25 | 連連看：好幾個症狀對到少數幾個原因 | `d-connect-match.tsx` | `CAUSES`、`SYMPTOMS` | 症狀 6 個、原因 5 個（剛好塞滿）；症狀約 10 字、原因約 8 字、理由 `why` 25 字 |
| SortBuckets | p26 | 二選一的判斷題，台下先喊、再點一下揭曉 | `d-sort-buckets.tsx` | `QUESTION`、`HINT`、`BUCKETS`、`ITEMS` | 中間的項目 4～6 個；兩邊各最多 4 張；檔名約 16 個英數字（`kind: 'text'` 的項目約 12 個中文字）、理由 20 字、兩邊的名字 6 字。項目預設畫成檔案（圖示＋等寬字）；不是檔名的判斷題，項目加 `kind: 'text'` |
| DoneChecklist | p27 | 交出去之前逐項打勾（驗收）或準備步驟 | `d-done-checklist.tsx` | `ACCEPT`、`PR`、`MERGE`、`PREP`、`TREE` | 清單 4～7 列（標題約 6 字、說明約 22 字），再多就拆頁；右邊檔案 4 個、資料夾樹 7 列；有 `cmd` 的準備步驟最多 5 個（終端機只放得下 6 行） |
| ClickReveal | p28 | 數字或答案有反差，先猜再揭曉 | `d-click-reveal.tsx` | `CARDS`、`INTRO` | 2～3 張卡（欄數照張數自動換）；題目 2 行（約 30 字）；大字答案 6 字；補充約 30 字 |
| CaseExplorer | p29 | 常見做法出了什麼事，切到改善做法對照 | `d-case-explorer.tsx` | `CASES` | 情境 2～4 個；每一邊 3～4 塊積木；泡泡 2 行內、情境說明約 30 字、結論一行約 34 字 |
| OptionCompare | p30 | 選最在意的條件看推薦（長條圖），或點欄位找自己（對照表） | `d-option-compare.tsx` | `TITLE`、`OPTIONS`、`CRITERIA`（長條圖）、`FEATURES`（對照表） | 選項 2～3 個（名稱 6 字）；條件 2～4 個；對照表 2～4 列、每格 6 字；推薦理由約 30 字；數字一律標「示意」 |

- ClickReveal：`CARDS` 有兩種卡，`strike`（舊數字劃掉、新數字掉下來）與 `cover`（掀開蓋子），可以任意混排、放在任何位置。
  `INTRO` 是卡片上方給台下看的一句（預設「先想好你的答案，再一起揭曉」），改成空字串就連同標籤一起拿掉、卡片往上長。
  揭曉是單向的，換一頁再回來才會重來。數字是示意時，在那張卡的 `note` 寫「示意」。
- SortBuckets 的 `HINT` 也是給台下看的一句，空字串就不顯示。`ITEMS` 每一項的 `kind`：不寫是 `'file'`（檔案圖示、等寬字，
  `.` 開頭的加「隱藏檔」標籤）、`'folder'`（資料夾圖示）、`'text'`（不畫圖示、一般字體，例如「每次對話都要遵守的規則」「open() / read()」）。
  同一題最好全部用同一種，混在一起左邊對不齊。
- OptionCompare 的長條圖與對照表比的是同一組 `OPTIONS`；要比另一組東西，複製一份另開一頁。

---

## 四、五份範本裡可以單獨拿來用的互動頁

五份範本在 `src/showcase/主題範本/<範本資料夾>/`。範本的元件不是一個元件一個檔，
而是集中在 `demos.tsx`、`diagrams.tsx`。**畫面上的字全部在 `slides.ts` 與資料檔**：
`demos.tsx`、`diagrams.tsx` 只負責怎麼畫，裡面沒有畫面上的字（只剩「、」「／」這類分隔符號），換題材不用動。

- 資料檔照頁分段，每一段上面標著「第 N 頁〈頁名〉用到」與那一段的容量。頁碼是範本原本的順序，刪頁、調頁序之後註解不會跟著變。
- 連按鈕、標籤、單位、圖例、SVG 圖解裡的字、螢幕閱讀器念的名稱（aria-label）都在資料檔。
- 有些字寫成小函式，例如 `(page: number) => \`看依據：第 ${page} 頁\``：只改反引號裡 `${…}` 以外的字。
- demo-kit 零件自己的字（`CopyButton` 的「複製／已複製」、`PhaseBar` 與 `SceneFrame` 的「重播」、
  `FileTile` 的「讀取中／新增／已修改」、狀態圓章給螢幕閱讀器念的「符合／不符合／部分」）是通用的介面字，通常留著就好。
  真的要換（例如做英文版）：在資料檔加一個常數，再到 `demos.tsx` 呼叫那個零件的地方接上 prop：
  `CopyButton` 的 `labels`、`PromptCard` 的 `copyLabels`、`PhaseBar`／`SceneFrame` 的 `replayLabel`、`FileTile` 的 `statusLabels`、
  `StatusMark`／`Verdict` 的 `label`。完整對照表在專案的 `docs/demo-kit.md`「零件內建的字」。

**如果學員的簡報本來就是從那份範本 `pnpm new-deck` 出來的，這些元件已經在自己的資料夾裡，直接用、只改資料檔就好。**
要從別份範本借，照第五部分的 B 做；下面每張表的「一起帶走」是只挑一個元件時要一起複製的小零件。

### 進化 `進化-我的AI開發工作流/`（資料檔 `demo-data.ts`，輔助檔 `agent-run.ts`）

| 元件 | 頁 | 適合 | 程式在 | 資料（`demo-data.ts`） | 容量 | 一起帶走 |
| --- | --- | --- | --- | --- | --- | --- |
| BeforeAfterDemo | 進化 p2 | 「以前 → 現在」的成對卡 | `demos.tsx` | `BEFORE_AFTER_HEADINGS`、`BEFORE_AFTER` | 3～5 組；每邊 `text` 15 字、`note` 18 字 | `ColumnHeading`、`PairCard` |
| WorkflowDiagram | 進化 p3 | 五個階段、兩道關卡、兩條回頭路的工作流圖解 | `diagrams.tsx` | `WORKFLOW_STAGES`、`WORKFLOW_GATES`、`WORKFLOW_LOOPS`、`WORKFLOW_TITLE` | 固定 5 個階段；名稱 2～3 字、說明兩行各 9 字、負責人 6 字；關卡與回頭路的字各 18 字 | 同檔的 `Pill`、`StageCard`、`textWidth`、`tint` 與上面的座標常數 |
| PromptCompareDemo | 進化 p4 | 同一個需求三種寫法，看 AI 要猜幾處 | `demos.tsx` | `PROMPT_TEXT`、`PROMPT_ASPECTS`、`ASPECT_WORD`、`PROMPT_LEVELS` | 固定 3 個版本；比較的事 3～5 件（每件 5 字）；提示詞最多 5 行 × 22 字；AI 回覆約 45 字；每格 14 字、結論 15 字 | `LEVEL_OPTIONS`、`LevelPromptCard` |
| AgentRunDemo | 進化 p5 | 終端機播放：讀專案、列計畫、停在關卡等你按允許、改檔、跑測試 | `demos.tsx` | `RUN_TEXT` 與 `RUN_` 開頭的那一組（`RUN_STEPS`、`RUN_PLAN`、`RUN_FILES`…） | 固定 5 格（名稱 4 字，AI／我各 13 字）；計畫 2～3 行 × 26 字；檔案 4 個（檔名 15 個半形字） | `agent-run.ts`（`useAgentRun`）、`RoleLine`、`GateCard`、`RUN_PHASE_NAMES` |
| ShipChecklistDemo | 進化 p6 | 交付前檢查清單，勾完才出現「可以交付了」 | `demos.tsx` | `CHECK_TEXT`、`CHECK_ITEMS`、`CHANGE_TITLE`、`CHANGE_FILES`、`CHANGE_LOOK`、`CHECK_DONE` | 4～7 項（標題 9 字、說明 16 字）；改動標題 20 字；改動的檔案 2～4 個；結論 20 字 | `ProgressRing` 與它上面的 `RING_*` 常數 |
| ResultsDemo | 進化 p8 | 幾件工作導入前後的時間：舊的劃掉、新的大字、一句為什麼 | `demos.tsx` | `RESULTS`、`RESULTS_COLUMNS`、`RESULTS_NOTE` | 3～6 列；工作 10 字、導入前 6 字、導入後 5 字、原因 14 字；`RESULTS_NOTE` 的「示意」換成真數字之前要留著 | `RESULT_COLS` |

### 專業 `專業-專題提案/`（資料檔 `proposal-data.ts`，輔助檔 `look.ts`、`glyphs.tsx`）

| 元件 | 頁 | 適合 | 程式在 | 資料（`proposal-data.ts`） | 容量 | 一起帶走 |
| --- | --- | --- | --- | --- | --- | --- |
| ProCoverDemo | 專業 p1 | 正式封面：左邊題目，右邊一欄提案資訊（就是署名） | `demos.tsx` | `COVER`（`ORG` 是公司名稱） | `meta` 3～5 列（標籤 4 字、內容 16 字）；大標 6 字；一句話約 40 字；kicker 12 字 | 無 |
| SummaryDemo | 專業 p2 | 三張結論卡加一條請求，每張卡可以跳到佐證頁 | `demos.tsx` | `SUMMARY`、`ASK`、`SUMMARY_TEXT` | 固定 3 張；大字 5 字；結論約 30 字（兩行）；依據 24 字；小表固定 3 列（標籤 9 字、數值 6 字）；請求 32 字 | `look.ts`（`toneTop`） |
| PainPointsDemo | 專業 p3 左半 | 一欄痛點清單 | `demos.tsx` | `PAINS_TITLE`、`PAINS` | 3～5 個；每個 14 字、補充 20 字（數字放右欄，不要放這裡） | 無 |
| ProblemStatsDemo | 專業 p3 右半 | 一個大數字，點分類看最常被問的三題 | `demos.tsx` | `MONTHLY_TOTAL`、`REPEAT_SHARE`、`REPEAT_COUNT`、`STATS_TEXT`、`REPEAT_CATEGORIES`、`SIDE_STATS` | 分類 2～4 類（最小一段 15% 以上、名稱 5 字）；每類前三題各 16 字；下方小卡固定 2 張（數字 6 字、標籤 9 字） | `FadeIn` |
| ArchitectureDiagram | 專業 p5 左半 | 六個元件的架構圖，低於門檻轉真人 | `diagrams.tsx` | `FLOW_NODES`、`ARCH_TEXT`、`THRESHOLD`、`GLYPHS` | 元件固定 6 個（名稱 5 字、技術 8 字）；短箭頭的字 3 字、查詢 6 字、回程 8 字；知識來源 9 字、補充 12 字 | `glyphs.tsx`（`GlyphPaths`）、同檔的 `ArchNode`、`display`、`LineTone` 與座標常數 |
| AnswerFlowDemo | 專業 p6 | 一個問題怎麼被系統回答，換兩個案例各走一次 | `demos.tsx` | `FLOW_NODES`、`FLOW_TEXT`、`CASE_OPTIONS`、`FLOW_CASES`、`FLOW_HOLD`、`THRESHOLD` | 案例固定 2 個（切換字 4 字）；問題約 40 字；附上的資料固定 3 張；文件固定 3 篇（標題、章節各 8 字）；回覆約 50 字；字幕固定 6 句、每句 24 字 | `glyphs.tsx`（`Glyph`）、`FadeIn`、`Chip`，以及 demos.tsx 第 6 頁那一段的小零件與常數 |
| TimelineDemo（甘特圖） | 專業 p7 | 週次時程、里程碑，點一個看交付物與驗收標準 | `demos.tsx` | `WEEKS`、`MONTHS`、`HOLIDAY_WEEK`、`HOLIDAY_LABEL`、`TIMELINE_TEXT`、`MILESTONES` | 8～20 週；里程碑 3～5 個（名稱 7 字、負責人 10 字、交付物固定 3 項 × 14 字、驗收 22 字）；沒有假期把 `HOLIDAY_WEEK` 設成 0 | `look.ts`（`weekSpan`）、`FadeIn`、`WEEK_NUMBERS`、`weekGrid` |
| BudgetTableDemo | 專業 p8 左半 | 預算明細表，合計自動算 | `demos.tsx` | `BUDGET`、`BUDGET_TEXT`、`BUDGET_NOTE`（`BUDGET_TOTAL`、`formatAmount` 自動算） | 3～6 項；項目 8 字、內容 14 字 | 無 |
| BudgetDiagram | 專業 p8 右半 | 預算佔比的圓環圖加圖例 | `diagrams.tsx` | `BUDGET`、`BUDGET_TEXT`（`BUDGET_TOTAL`、`budgetShare` 自動算） | 同上；每一項要佔 5% 以上，圓環上才看得到 | `look.ts`（`ringSegments`）與同檔的 `DONUT`、`LEGEND_*`、`display` 常數 |
| RiskDemo | 專業 p9 | 風險表，切換「執行對策前／後」看等級降下來 | `demos.tsx` | `RISKS`、`RISK_TEXT`、`RISK_LEVELS`、`RISK_VIEWS`、`riskLook` | 3～6 項；風險 10 字、影響 16 字、對策 26 字（一行） | `LevelMark` |
| DecisionDemo | 專業 p10 | 最後一頁：大標加兩張並排的決議卡 | `demos.tsx` | `DECISION` | 固定 2 項；大標 10 字；決議 12 字、說明 26 字；最下面一句約 30 字 | 無 |

SummaryDemo 的跳頁：`SUMMARY[].target` 與 `ASK.target` 寫的是**頁的 id**（`problem`、`timeline`、`budget`、`decision`），不是頁碼。
按鈕上的「第 N 頁」照目前的頁序算（`usePageOf`），按下去照 id 跳（`useJumpToStep`）；刪頁、調頁序都不用回來改，
目標頁被刪掉那顆按鈕會自己藏起來。只有改了某一頁的 `id` 時，`target` 要跟著改。

### 輕鬆 `輕鬆-學習心得/`（資料檔 `content.ts`，輔助檔 `curve.ts`）

| 元件 | 頁 | 適合 | 程式在 | 資料（`content.ts`） | 容量 | 一起帶走 |
| --- | --- | --- | --- | --- | --- | --- |
| CoverDemo | 輕鬆 p1 | 大標加三張便利貼彈進來的封面 | `demos.tsx` | `COVER`（`speaker` 加 `event` 就是署名，謝謝頁也會用） | kicker 10 字；大標兩行 4 字＋7 字；一句話 20 字；身分 16 字、活動 10 字；數字固定 3 個（值 3 字、標籤 8 字）；便利貼固定 3 張（10 字＋12 字） | `StickyStack`、`SpeakerLine`、`NOTE_SPOTS`、`COVER_NOTES` 與型別 `StickyNote` |
| ChallengeDemo | 輕鬆 p2 右半 | 一張「挑戰書」，幾條約定加印章 | `demos.tsx` | `CHALLENGE` | 約定 3～4 條、每條 13 字；標題 8 字；印章 3 字 | 無 |
| TimelineDemo（四週歷程） | 輕鬆 p3 | 四週時間軸加信心曲線，點一週看做了什麼、卡在哪 | `demos.tsx` | `WEEKS`、`WEEK_TEXT` | 固定 4 週；標題 9 字、曲線註解 5 字；做了什麼固定 3 項 × 16 字；卡在哪、怎麼過的各 26 字 | `curve.ts`（`smoothPath`）、`MoodCurve`、`WeekDetail`、`Callout`、`CURVE`、`moodY`、`colX` |
| PitfallsDemo | 輕鬆 p4 | 三張翻牌卡：正面先猜，背面看後來怎麼了 | `demos.tsx` | `PITFALLS`、`PITFALL_TEXT` | 固定 3 張；問題 22 字（兩行）；結果 26 字；學到 22 字 | `FlipCard` |
| PromptsDemo | 輕鬆 p5 | 三段常用提示詞並排，按「複製」帶走 | `demos.tsx` | `PROMPTS`、`PROMPT_TEXT` | 固定 3 段；標題 4 字、時機 12 字；提示詞最多 5 行 × 14 字；為什麼 24 字 | 無 |
| StreakDemo | 輕鬆 p6 右半 | 小工具跑起來的樣子，切換「少了這三行／補上這三行」 | `demos.tsx` | `STREAK`、`STREAK_TEXT`（跟 `slides.ts` 的 `STREAK_CODE` 綁在一起） | 沒有自由填字的容量：換成自己的程式碼時，連這個元件一起換，或把右半邊改成 `points` | `VERSIONS` 與型別 `Version` |
| QuizDemo | 輕鬆 p8 | 單選小測驗，選完馬上對答案，最後計分 | `demos.tsx` | `QUIZ`、`QUIZ_TEXT`、`quizVerdict` | 3～4 題；題目 30 字；選項固定 3 個、每個 30 字；解釋 26 字；計分結論 15 字 | `LETTERS`、`optionLook` 與型別 `OptionState` |
| NextStepsDiagram | 輕鬆 p9 右半 | 接下來的路線圖：起點、三站、終點旗子 | `diagrams.tsx` | `NEXT_STEPS` | 固定 3 站；標題 8 字；起點 10 個半形字、終點 8 個半形字；每站日期 12 個半形字、內容 12 字 | `curve.ts` 與同檔的 `CARD`、`STOPS`、`START`、`FLAG` |
| ThanksDemo | 輕鬆 p10 | 跟封面呼應的謝謝頁：大標加三張便利貼 | `demos.tsx` | `THANKS`（左下的署名讀 `COVER.speaker` 與 `COVER.event`） | kicker 6 字；大標 3 字＋5 字；一句話 24 字；便利貼固定 3 張（10 字或約 20 個半形字的網址，補充 12 字） | `StickyStack`、`SpeakerLine`、`NOTE_SPOTS`、`THANKS_NOTES` 與型別 `StickyNote` |

ThanksDemo 的第一張便利貼預設是共筆網址（`example.com` 是保留給範例的網址）。學員沒有連結時，換成一句別的話（例如「會後歡迎來聊」），
那一張的 `mono` 改成 `false`；不要留範例網址上台。

### 開發者 `開發者-技術分享/`（資料檔 `talk-data.ts`，輔助檔 `code-theme.ts`）

| 元件 | 頁 | 適合 | 程式在 | 資料（`talk-data.ts`） | 容量 | 一起帶走 |
| --- | --- | --- | --- | --- | --- | --- |
| CostCard | 開發者 p2 右半 | 一個大數字（每週花多少時間）加組成清單（每一步一條長條） | `demos.tsx` | `CHORES`、`COST_TEXT`（大數字由 `CHORES` 的分鐘數加總） | 清單最多 6 項、每項 14 字；標題 14 字、大數字下面那一句 14 字 | 無 |
| TerminalDemo | 開發者 p4 | 選一個指令，終端機逐行跑，右邊看寫出了什麼檔 | `demos.tsx` | `COMMANDS`、`REPORT`、`TERMINAL_TEXT`（另外讀 `TALK`、`KEEP_WORDS`） | 指令最多 4 個（膠囊 14 個英數字）；每個指令輸出最多 15 行 × 44 字；不寫檔時的說明 40 字；週報最多 3 組、每組摘要 34 字 | `COMMAND_OPTIONS`、`useLineReveal`、`TerminalRun`、`ReportPreview`、`ReportDoc`、`EmptyPreview`、`NoFileGlyph` |
| SpecMapDemo | 開發者 p5 | 點一段規格，標出 AI 照著寫的行與自己多補的行 | `demos.tsx` | `CLI_TS`、`SPEC_PIECES`、`SPEC_TEXT`、`CODE_LANGUAGE`（另外讀 `KEEP_WORDS`） | 規格最多 4 段、每段 36 字；每段程式碼最多 14 行 × 64 個英數字；AI 補的最多 2 項 × 30 字；左下統計連同 `footerNote` 一行 28 字 | `code-theme.ts`、`CodeLines`、`Legend`、`LINE_MARK`、`CODE_SIZE` 與型別 `LineMark` |
| PipelineDiagram | 開發者 p6 | 幾個步驟、幾個檔案的管線圖，標出唯一連網路的那一步 | `diagrams.tsx` | `STAGES`、`NETWORK_STAGE`、`PURE_STAGE`、`PIPELINE_TEXT` | 3～5 步（自動平均排開）；名稱 6 字、檔名 16 個英數字、箭頭上的資料 8 個英數字；分岔標題 8 字、說明 10 字；結論 60 字；空字串的那一塊就不畫 | 同檔的 `Arrowheads`、`StageNode`、`MONO` 與座標常數 |
| CodeTour | 開發者 p7 | 大字程式碼導覽：點右邊一段說明，左邊標出對應的行 | `demos.tsx` | `SUMMARIZE_TS`、`CODE_TOUR`、`CODE_TOUR_START`、`PROMISE_ALL_LINES`、`TOUR_TEXT`、`CODE_LANGUAGE`（另外讀 `KEEP_WORDS`；`CodeLines` 讀 `SPEC_TEXT.aiTag`） | 程式碼最多 20 行 × 60 個英數字；說明最多 4 段（標題 12 字、內容 24 字） | `code-theme.ts`、`CodeLines`、`LINE_MARK`、`CODE_SIZE` 與型別 `LineMark` |
| PerfDemo | 開發者 p8 | 改寫前後的長條圖，看時間花在哪一步 | `demos.tsx` | `STAGES` 的秒數、`PERF`、`PERF_TEXT`、`NETWORK_STAGE`（合計、橫軸、百分比都自動算；另外讀 `KEEP_WORDS`，`CodeLines` 讀 `SPEC_TEXT.aiTag`） | 同時送出的請求最多 3 條（名稱 4 字）；右下角節錄最多 3 行 × 36 個英數字；做法說明 26 字；測量條件 30 字 | `Bar`、`BarLabel`、`AiRequests`、`VERSION_OPTIONS`、`CHART_COLS`、`AXIS_BOX`、`pct`、`secondsText`、`moveTransition`，加上 `CodeLines` 那一組與 `code-theme.ts` |
| Takeaways | 開發者 p9 左半 | 2×2 的「帶回去的四件事」 | `demos.tsx` | `TAKEAWAYS_TITLE`、`TAKEAWAYS`（另外讀 `KEEP_WORDS`） | 4 張（3 張會空一格）；每張 16 字、補充 24 字 | 無 |
| QaCard | 開發者 p9 右半 | 謝謝聆聽、講者、程式碼網址可以一鍵複製 | `demos.tsx` | `QA`、`TALK`（講者 `speaker`、帳號 `handle`、網址 `repo`） | 網址一行約 34 個英數字、最多兩行；邀請提問那一句 30 字 | 無 |

- ⚠ 行號是寫死的：改了 `CLI_TS` 的行數，要同步改 `SPEC_PIECES[0]` 的 `startLine` 與 `owners`；
  改了 `SUMMARIZE_TS` 的行數，要同步改 `CODE_TOUR` 每一段的 `lines` 與 `PROMISE_ALL_LINES`。
- **QaCard 沒有網址時**：`TALK.repo` 改成空字串，網址那一塊（小標、網址、複製鈕）整塊不顯示，不用改 `demos.tsx`；沒有帳號時 `handle` 也留空字串，講者卡與封面署名行都會略過它。
  也可以把 `slides.ts` 第 9 頁的右欄換成 `title` 版型（`kicker: 'Q&A'`、`heading: '謝謝聆聽'`、署名放 `byline`），
  再從 import 拿掉 `QaCard`。

### 紙本 `紙本-讀書會導讀/`（資料檔 `book.ts`，沒有輔助檔）

| 元件 | 頁 | 適合 | 程式在 | 資料（`book.ts`） | 容量 | 一起帶走 |
| --- | --- | --- | --- | --- | --- | --- |
| BookCover | 紙本 p1 右半 | 純 CSS 畫的書封 | `demos.tsx` | `BOOK` | 書名最多 3 行（`titleLines`），中文每行 6 字、英文約 11 個字母（某一行更長時整組自動縮小一階，最小 38px）；副標 24 字 | `BOOK_SERIF`、`TITLE_SIZES`、`useTitleSize` |
| TocDiagram | 紙本 p2 右半 | 全書目錄，標出今天讀的章節 | `diagrams.tsx` | `CHAPTERS`、`TOC_TEXT`、`pageLabel` | 最多 8 章（6 章以內字最大）；章名 14 字；今天讀的最多 3 章、每章摘要 24 字；頁碼寫 0 不畫頁碼與點線；全書超過 8 章只列相關章節，`TOC_TEXT.count` 改成全書章數 | 同檔的 `TOC`、`statusColor`、`v`、`tint`、`textWidth` |
| QuoteCarousel | 紙本 p3 | 大字引言卡，可以切換，附出處與導讀筆記 | `demos.tsx` | `QUOTES`、`QUOTE_TEXT`、`pageLabel` | 最多 4 句；每句最多 3 行 × 18 字（用 `\n` 指定換行）；螢光筆那段 14 字、必須是原文一字不差；筆記 40 字；頁碼寫 0 不顯示（右邊卡片標頭改顯示 `chapter`，16 字）；英文原文每行約 34 個字母、mark 約 30 個字母，`QUOTE_TEXT` 引號改 “ ” | `QuoteText`、`stackClass`、`BOOK_SERIF` |
| ConceptMapDiagram | 紙本 p5 | 概念之間的關係圖：CONCEPTS 照順序排成一圈，箭頭指向下一個，最後一個用虛線指回第一個 | `diagrams.tsx` | `CONCEPTS`（`name`、`gist`、`next`、`accent`）、`CONCEPT_MAP.center` | 3～6 個概念（3 個上 2 下 1、4 個上 2 下 2、5 個上 3 下 2、6 個上 3 下 3）；名字 6 字；方塊小字 `gist` 10 字；箭頭 `next` 10 字（空字串不畫）；中間 name 9 字、sub 10 字（name 空字串不畫） | 同檔的 `MAP`、`rowXs`、`placeNodes`、`aboveLabel`、`sideLabel`、`routeEdge`、`ConceptNode`、`v`、`textWidth` 與型別 `MapNode`、`EdgeLabel` |
| PromptCheck | 紙本 p7 | 幾個開關：關掉任何一段，看 AI 會從哪裡開始猜（這本虛構書專用，換書通常整頁刪掉） | `demos.tsx` | `PROMPT_PARTS`、`CHECK_TEXT` | 3～5 段（名字 4 字，名字與顏色寫在 `PROMPT_PARTS` 裡，不跟 `CONCEPTS` 連動）；每段 40 字；有寫／沒寫的結果各 26 字；結論 20 字 | `ALL_ON`、`ROW_GRID`、`ROWS_STYLE` |
| DiscussionDeck | 紙本 p8 | 討論題一題一題揭曉，可以展開延伸提示 | `demos.tsx` | `QUESTIONS`、`DISCUSS_TEXT` | 2～3 題（一題一欄）；題目最多 3 行 × 15 字；延伸提示最多 2 點 × 28 字；左上的進行方式 26 字 | `stackClass`、`CARD_BACK`、`COLS_STYLE` |
| NextMeeting | 紙本 p9 右半 | 下次聚會卡：日期、時間、範圍、地點 | `demos.tsx` | `NEXT_SESSION` | 資訊最多 4 列、每列 22 字；回家作業 20 字（空字串就不顯示） | 無 |

- `CONCEPTS` 是陣列，一個概念一筆：第 4 頁的表格（名字、定義、例子整張）與第 5 頁的關係圖都照它產生，3～6 個，改名、增減只改 `book.ts`。第 7 頁的 PromptCheck 不讀它。
- `CHAPTERS` 的 `status` 會自動決定第 2 頁的條列與「今天讀幾章」、封面的範圍、第 9 頁的下次範圍與「認領導讀」。

---

## 五、怎麼複製

### A. 範例集的元件（一個元件一個檔）

1. 在範例集找到那一頁，查第三部分的表，找到檔名。
2. 把整個檔案複製到自己的簡報資料夾，檔名不用改：

   ```bash
   cp src/showcase/互動範例/d-click-reveal.tsx "src/decks/<資料夾>/"
   ```

   PromptRecipeCard 要連 `b-recipe-store.ts` 一起複製。其他元件都只有一個檔。
3. **import 路徑不用改。** 範例集在 `src/showcase/互動範例/`，`pnpm new-deck` 建的簡報在 `src/decks/<資料夾>/`，
   兩個都在 `src/` 底下第二層，檔案裡的 `'../../components/demo-kit'` 指到的是同一個地方。
   只有簡報放在別的深度時，才要調整 `../` 的層數。
4. 在 `slides.ts` 從新檔 import，放進 `demo` 版型，照範例集的寫法加 `bare: true`：

   ```ts
   import { ClickReveal } from './d-click-reveal';

   {
     id: 'guess',
     title: '先猜再揭曉',
     description: '時間、token、來回次數，都跟直覺差很多（示意）。',
     body: { kind: 'demo', render: ClickReveal, bare: true },
   },
   ```

   導言寫這一頁的結論或看點。ClickReveal 卡片上方已經有給台下看的 `INTRO`（「先想好你的答案，再一起揭曉」），
   每張卡也有「點一下揭曉」或「點一下掀開」，導言不要再寫一次「先猜猜看，再點卡片揭曉」。講者怎麼操作，寫在 `slides.ts` 那一頁上方的註解，上台時口頭帶。
   範例集每一頁的導言是在介紹元件（「ClickReveal（d-click-reveal.tsx）：…」），不要照抄到自己的簡報。
5. 只改檔案上面「資料」那一段：第三部分「要改的常數」那幾個，加上 `TEXT` 裡想換說法的固定字。版面、互動、動畫的程式不用動。
   改完照檔頭的「容量」檢查一次字數。
6. 同一個元件要放兩頁、用兩份不同的資料：複製成兩個檔，改檔名，也把 `export function` 的元件名稱改掉（例如 `ClickRevealCost`、`ClickRevealTime`），避免 import 時撞名。

### B. 範本裡的互動頁（集中在 demos.tsx）

學員的簡報就是從那份範本建的：元件已經在自己的 `demos.tsx`，直接用，只改資料檔。

要從**別份**範本借，有兩種做法：

**整包帶走（建議，不用改任何路徑）**

1. 在自己的簡報資料夾開一個子資料夾，例如 `src/decks/<資料夾>/from-pro/`。
2. 把那份範本資料夾裡**除了 `slides.ts`、`index.tsx` 以外**的檔案全部複製進去
   （例如專業範本是 `demos.tsx`、`diagrams.tsx`、`proposal-data.ts`、`look.ts`、`glyphs.tsx`）。
3. 子資料夾跟範本一樣在 `src/` 底下第三層，所以檔案裡的 `'../../../components/demo-kit'` 不用改。
4. `slides.ts` 寫 `import { TimelineDemo } from './from-pro/demos';`，改 `from-pro/proposal-data.ts` 裡那一頁的資料。
   沒用到的其他元件是 export 出去的，留著不會被 lint 或 build 擋下。
5. 有跳頁按鈕的元件（專業的 SummaryDemo）寫的是範本那幾頁的 id（`problem`、`timeline`、`budget`、`decision`）。
   自己的簡報沒有這些 id，按鈕會自己藏起來；要用就把 `target` 改成自己那幾頁的 id。

**只挑一個元件（比較乾淨，要自己改路徑）**

1. 新開一個檔，例如 `src/decks/<資料夾>/timeline.tsx`。
2. 從範本的 `demos.tsx` 複製元件本身，加上第四部分「一起帶走」那一欄的小零件與常數，
   以及檔案開頭它用到的 demo-kit import。
3. 把那一列「資料」欄的常數與型別從範本的資料檔複製過來（放在新檔上面，或另開一個 `.ts`；
   `.tsx` 只能 export 元件，資料要 export 就放 `.ts`）。
4. **把 `'../../../components/demo-kit'` 改成 `'../../components/demo-kit'`**：範本在第三層，學員的簡報在第二層。
   `pnpm new-deck` 整份複製時會自動改，自己挑元件時要手動改。

### C. 只用 demo-kit 的零件

在自己簡報的 `demos.tsx` 直接 import，路徑是：

```ts
import { AppWindow, TermLine, CopyButton } from '../../components/demo-kit';
```

零件的長相在範例集 p3～p4，一句話說明在 `src/components/demo-kit/index.ts` 開頭，props 與用法見 `docs/demo-kit.md`
（interactive-slide-deck 的 `references/demo-kit.md` 是同一份內容的摘要）。常用的幾個：

- **跳頁按鈕**：`const jumpTo = useJumpToStep();` 再 `jumpTo('budget')`，寫的是頁的 `id`，刪頁、調頁序之後還是跳到對的那一頁。
  要在按鈕上顯示頁碼用 `usePageOf()`：`pageOf('budget')` 回傳目前的頁碼，那一頁被刪掉回傳 0，這時把按鈕藏起來。
  舊的 `useJumpTo()` 寫的是頁碼（`jump(5)`），頁序一變就跳錯，新寫的不要用。
- **不留孤字**：`TailText` 只在標點後面換行，不會留一個字在最後一行；窄卡片給 `limit={16}`，別的標點用 `seps` 指定。
- **檔名太長**：`FileTile` 給 `width`（預設 128，`ExpenseList.tsx` 約 150、`useLocalStorage.ts` 約 180），同一列給一樣的寬度。
- **資料夾樹裡順帶出現的 `.env.local`**：`TreeRow` 給 `plainName`，名字照原樣顯示，不會看起來像反白選取。

### 複製完一定要做

1. `pnpm lint` 與 `pnpm build`。
2. 稽核那一頁，**點過每一個按鈕、等動畫播完再量一次**（`window.__slideAuditOnce()`）。揭曉、展開之後才出現的內容最常溢出。
3. 學員打算讓台下切換主題的話，用 `?theme=` 五套都看過。

---

## 常見錯誤

| 錯誤 | 會發生什麼 | 怎麼做才對 |
| --- | --- | --- |
| 從 `src/showcase/` import（`from '../../showcase/互動範例/demos-d'`） | 現在能跑，但範例集之後改版或被刪掉，自己的簡報就壞掉 | 一律複製到自己的資料夾；共用零件只從 `src/components/demo-kit` import |
| 把好幾個範例集元件貼進同一個 `demos.tsx` | 各檔內部的名稱會撞（每個檔都有 `TEXT`，還有 `LAYOUT`、`START`、`HOLD`、`QUESTIONS`、`TreeItem`、`ModeId`…），型別檢查失敗 | 一個元件一個檔，檔名照抄 |
| 從範本單獨挑元件，忘了把 `../../../` 改成 `../../` | 找不到模組，那份簡報的網址顯示錯誤頁（路由是用到才載入，首頁與其他簡報照常） | 改路徑，或改用「整包帶走」 |
| 刪掉一個元件，留下它專用的小零件或常數 | `pnpm lint`（`no-unused-vars`）報錯；`tsconfig.app.json` 開了 `noUnusedLocals`，`pnpm build` 也會失敗 | 沒有 export 的小零件、常數跟著刪；export 的元件沒用到可以留著 |
| 單獨刪掉資料檔的常數或輔助檔（例如進化的 `agent-run.ts`、紙本的 `PROMPT_PARTS`），元件還留著 | `tsc` 報 `has no exported member` 或 `Cannot find module`，整份簡報打不開 | 資料常數與輔助檔留著；要刪就先刪用到它的元件，再照 `outlines.md`「刪頁的通則」清 |
| 刪頁之後 `slides.ts` 還 import 著那頁的元件 | `pnpm lint` 與 `pnpm build` 都報未使用的 import | 照 `slides.ts` 最上面「哪幾頁可以刪」列的名字一起刪，再跑 `npx tsc -p tsconfig.app.json --noEmit` |
| 跳頁按鈕寫死頁碼（`useJumpTo()` 的 `jump(5)`、`看第 5 頁`） | 刪頁、調頁序之後按鈕跳到錯的頁 | 用 `useJumpToStep()` 的 `jumpTo('頁的 id')` 跳、`usePageOf` 算頁碼；DecisionTreeWalker 的 `RESULTS[].step`、專業範本的 `SUMMARY[].target` 與 `ASK.target` 已經是這樣寫 |
| 改了某一頁的 `id`，跳頁的 `step`／`target` 沒跟著改 | 那顆按鈕自己藏起來，台下看不到 | 改 id 時搜一次舊的 id，一起改 |
| 資料塞超過容量（多一列、多一題、字太長） | 溢出，常常是點了按鈕之後才溢出 | 看第三、四部分的容量欄，與檔頭（或資料檔那一段上面）的「容量」；放不下就拆頁 |
| 導言重寫一次元件畫面上已經有的操作提示 | 同一句話出現兩次，字變多、重點變模糊 | 導言寫這一頁的結論；操作寫在 `slides.ts` 那一頁上方的註解，講的時候口頭帶 |
| 拿掉 `bare: true` | 外框面板的內距吃掉空間，元件被擠到溢出 | 範例集與範本的互動頁大多是 `bare: true`，照抄 |
| 把「示意」拿掉 | 台下以為是真實數據 | 換成學員自己量過的數字之前，「示意」要留著 |
| 想換顏色就寫色碼，或寫 `bg-${tone}` | 換主題時那一塊不會跟著換；拼接的 class Tailwind 不會產生 | 只用 token；依 tone 換色查 demo-kit 的 `solidBg`、`toneText`、`tintBg`、`toneBorder`、`toneEdge` |
| 兩份範本的同名元件搞混（兩個都叫 `TimelineDemo`） | 借錯元件 | 先打開那一頁確認長相，再看是哪一份範本的 `demos.tsx` |
