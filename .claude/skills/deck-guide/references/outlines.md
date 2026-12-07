# 大綱骨架

先挑最接近場合的骨架，再把學員的核心訊息與素材填進去。骨架是起點，不是規定：
學員的內容不適合某一頁就刪，需要多講一段就加。

## 頁數換算

| 長度 | 頁數 | 互動頁 |
| --- | --- | --- |
| 5 分鐘 | 6～8 | 1 |
| 10 分鐘 | 10～12 | 2～3 |
| 15 分鐘 | 12～15 | 2～4 |
| 20 分鐘 | 15～20 | 3～5 |

- 一頁大約講 1 分鐘，互動頁 2 分鐘。
- **互動頁**是現場要操作好幾下、或請台下參與的頁：測驗、連連看、ChatPlayground、AnswerFlowDemo 播一次、現場 Demo。
  講者點一下就揭曉、或只是拿來看的 demo 頁（SummaryDemo、TimelineDemo、RiskDemo、ClickReveal 一張一張翻）算一般頁。
  例：專業範本 10 頁裡有 8 頁用到 demo 元件（連封面與最後一頁都是），但現場真的要操作的通常只挑 2 頁，其他當一般頁講。
- 封面與結尾不太花時間，不用算進去。
- 頁數不夠：把一頁裡的兩件事拆開，而不是加新主題。頁數太多：先砍背景介紹與細節表格。

## 節奏的四條規則

1. **開場 30 秒講出核心訊息。** 封面的 `lead` 或第 2 頁就要出現那一句話。
2. **大約每 3 頁要有一頁「不是字」的**：圖解、互動、終端機、前後對照。
3. **概念 → 體驗 → 概念 → 體驗。** 講完一個觀念就讓台下看到或操作一次。
4. **最後一頁回到核心訊息**，再加一句「台下現在可以做什麼」。

下面每個骨架的「版型 / 元件」欄：小寫是九種版型（`title` `points` `table` `code` `diagram` `demo` `split` `assets` `html`），
大寫開頭是互動元件：範例集的元件、五份範本裡的互動頁，或 demo-kit 的零件（在哪裡看、從哪裡複製見 `patterns.md`）。

---

## 專題提案、期末報告（建議主題：專業）

說服評審或主管：**結論先行，每一個主張都有數字或圖撐著。**

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面：專題名稱 + 一句話價值 + 提案人 | `title`（提案人、日期寫在 `byline`），或專業範本的 ProCoverDemo（右邊一欄提案資訊） |
| 2 | 結論先講：三個重點（做什麼、效益、需要什麼） | `points`，或專業範本的 SummaryDemo（卡片可以跳到佐證頁） |
| 3 | 問題：現在哪裡痛、有多痛（數字） | `split`（points + 專業範本的 ProblemStatsDemo：要有總量、比例、每類前三題的次數）；只有問卷百分比的話，用 ClickReveal 一張一張揭曉，或專業範本的 BudgetDiagram 圓環圖畫佔比。**沒有的數字不要補編** |
| 4 | 目標與衡量方式 | `table`（目標、指標、目前、目標值） |
| 5 | 解法架構 | `diagram` |
| 6 | 它怎麼運作：一個實際的例子走一次 | AnswerFlowDemo、PipelineTrack、StepScreenPlayer |
| 7 | 跟其他做法比較 | OptionCompare、`table` |
| 8 | 時程與里程碑 | 專業範本的 TimelineDemo（甘特圖）或 `diagram` |
| 9 | 資源與預算 | `table`；學生專題沒有預算時改成「分工與需要的協助」，或把分工寫進 TimelineDemo 每一項的負責人 |
| 10 | 風險與對策 | `table`（風險、影響、對策）或 RiskDemo |
| 11 | 請求決策：需要台下做什麼 | `title`，或專業範本的 DecisionDemo（兩張並排的決議卡） |

期末報告（已經做完的專題）把 6～10 換成：實際成果與數字、Demo、遇到的困難與解法、下一步。

## 成果發表、工具介紹、課程教學（建議主題：進化）

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面 | `title`（講者、場合寫在 `byline`） |
| 2 | 以前 vs 現在 | `split`、進化範本的 BeforeAfterDemo，或 CaseExplorer |
| 3 | 全貌：流程或架構一張圖 | `diagram` 或 MorphStoryboard |
| 4～6 | 每一個步驟一頁：怎麼做 + 範例 | `code`、PromptCard、PromptCompareDemo、TerminalDemo |
| 7 | 現場操作一次 | ChatPlayground、AgentRunSimulator、StepScreenPlayer |
| 8 | 常見錯誤 | IssueSpotter、ClickReveal |
| 9 | 交付前的檢查 | DoneChecklist、進化範本的 ShipChecklistDemo |
| 10 | 成果與數字 | `table`、進化範本的 ResultsDemo（舊的劃掉、新的大字） |
| 11 | 收尾：一句話 + 台下可以做什麼 | `title` 或 `points` |

## 學習心得、社群分享（建議主題：輕鬆）

第一人稱、故事線：**我是誰 → 為什麼開始 → 過程 → 踩坑 → 收穫 → 你也可以。**

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面 | `title`（署名寫在 `byline`），或輕鬆範本的 CoverDemo（便利貼） |
| 2 | 我是誰、為什麼開始 | `points` 或 `split`（points + 素材） |
| 3 | 過程：時間軸 | 輕鬆範本的 TimelineDemo（四週 + 信心曲線） |
| 4 | 踩過的坑（先讓台下猜） | PitfallsDemo（翻牌）、ClickReveal |
| 5 | 最有用的三個方法或提示詞 | PromptsDemo（三段並排、可以複製）、PromptCard |
| 6 | 小測驗：台下一起來 | QuizDemo（單選）、ConnectMatchQuiz、SortBuckets |
| 7 | 收穫與下一步 | `points` |
| 8 | 謝謝 + 聯絡方式或資源 | `title`，或輕鬆範本的 ThanksDemo（跟封面呼應的便利貼） |

## 技術分享、Lightning Talk（建議主題：開發者）

Lightning Talk 只講一件事：**問題 → 解法 → 現場跑一次 → 一個學到的事。**

**5 分鐘版（6 頁，互動 1 頁）**：

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面 | `title`（講者、帳號、場合寫在 `byline`） |
| 2 | 問題：每天在重複做的事 | `points`，或 `split`（points + 開發者範本的 CostCard） |
| 3 | 解法長什麼樣（介面或核心設定） | `code` |
| 4 | 現場 Demo | TerminalDemo，或 demo-kit 的 `AppWindow` terminal + `TermLine` |
| 5 | 數字或學到的事（擇一） | PerfDemo、`table` 或 `points` |
| 6 | Q&A + 連結 | `title`，或 `split`（開發者範本的 Takeaways + QaCard，網址可以一鍵複製） |

**10 分鐘版（9 頁）**：

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面 | `title` |
| 2 | 問題：每天在重複做的事 | `points` |
| 3 | 解法的介面（`--help`、API） | `code` |
| 4 | 現場 Demo | TerminalDemo，或用 demo-kit 的 `AppWindow` terminal + `TermLine` 自己組 |
| 5 | 架構 | `diagram`（例：開發者範本的 PipelineDiagram） |
| 6 | 核心程式碼 | `code`（多分頁、highlightLines），或開發者範本的 CodeTour（大字、點說明標出對應的行） |
| 7 | 數字：前後對照 | PerfDemo（前後長條圖）、`table` |
| 8 | 學到的事 | `points` |
| 9 | Q&A | `title`，或開發者範本的 QaCard |

20 分鐘的技術分享在 4、5 之間加：踩坑（IssueSpotter）、怎麼跟 AI 分工（開發者範本的 SpecMapDemo、PromptRecipeCard）、決策過程（DecisionTreeWalker）。

## 讀書會、知識導讀（建議主題：紙本）

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面：書名、章節、導讀人 | `title`（導讀人、日期、地點寫在 `byline`），可以 `split` 右邊放紙本範本的 BookCover |
| 2 | 今天的範圍與一句話摘要 | `points`，或 `split`（points + 紙本範本的 TocDiagram） |
| 3 | 核心概念 | `table`（概念、一句話定義、例子） |
| 4 | 概念之間的關係 | `diagram` |
| 5 | 書中的金句（附出處） | QuoteCarousel |
| 6 | 範例對照 | `code` 分頁或 `split` |
| 7 | 我同意、我不同意的地方 | CaseExplorer、`split` |
| 8 | 台下動手：判斷或分類（可選） | SortBuckets（範例集，項目不是檔名時用 `kind: 'text'`）、ConnectMatchQuiz、輕鬆範本的 QuizDemo |
| 9 | 討論題 | DiscussionDeck（逐題揭曉）；討論時間通常不算在導讀時間裡，訪談時問清楚 |
| 10 | 延伸閱讀與下次預告 | `points`，或 `split`（points + 紙本範本的 NextMeeting） |

## 作品集、面試簡報（建議主題：專業或進化）

| # | 這一頁 | 版型 / 元件 |
| --- | --- | --- |
| 1 | 封面：名字、一句話定位 | `title`（聯絡方式或場合寫在 `byline`） |
| 2 | 我會什麼（三項，各附一個證據） | `points` |
| 3～5 | 每個作品一頁：問題、我的角色、做法、結果 | `split`（points + 截圖或 demo） |
| 6 | 最有代表性的一個作品深入講 | `diagram` + `code` |
| 7 | 我怎麼跟 AI 一起工作 | PromptRecipeCard、PipelineTrack |
| 8 | 聯絡方式 | `title` |

---

## 五份範本各有哪些頁

`pnpm new-deck --from <範本>` 會整份複製，下面是每份範本的頁面（照各自 `slides.ts` 的 `steps` 順序），方便挑**結構最接近**的那一份。
`--from` 決定結構，外觀另外用 `--theme` 指定，兩者不必同一套（例如用專業範本的結構、進化主題的外觀）。

每份範本都是 `slides.ts`、`demos.tsx`、`diagrams.tsx`、`index.tsx` 四個檔，**再加一個資料檔**，有的還有輔助檔：

- **畫面上的字只在兩個地方**：`slides.ts`（頁首 `title`、導言 `description`、一般版型頁的內容，例如封面、條列、表格、程式碼）
  與資料檔（互動頁與圖解上的每一個字，連按鈕、標籤、單位、圖例、SVG 裡的字都在）。
- `demos.tsx`、`diagrams.tsx` 與輔助檔只負責怎麼畫、怎麼動，換題材不用動。
- 資料檔照頁分段，每一段上面寫了「第 N 頁〈頁名〉用到」與容量（最多幾項、每項幾個字）。頁碼是範本原本的順序。
- `slides.ts` 最上面的註解寫著「字在哪裡改」與「哪幾頁可以刪」，動手前先讀。

| 範本 | `--from` | 資料夾 | 資料檔 | 輔助檔（只管怎麼畫） | 頁數 | 預覽 |
| --- | --- | --- | --- | --- | --- | --- |
| 我的 AI 開發工作流 | `evolve` | `src/showcase/主題範本/進化-我的AI開發工作流/` | `demo-data.ts` | `agent-run.ts` | 9 | `#/themes/evolve` |
| 專題提案：AI 客服知識庫 | `pro` | `src/showcase/主題範本/專業-專題提案/` | `proposal-data.ts` | `look.ts`、`glyphs.tsx` | 10 | `#/themes/pro` |
| 30 天 AI 學習心得 | `casual` | `src/showcase/主題範本/輕鬆-學習心得/` | `content.ts` | `curve.ts` | 10 | `#/themes/casual` |
| Lightning Talk：用 Claude Code 寫一個 CLI | `dev` | `src/showcase/主題範本/開發者-技術分享/` | `talk-data.ts` | `code-theme.ts` | 9 | `#/themes/dev` |
| 讀書會導讀：寫給工程師的提示工程 | `paper` | `src/showcase/主題範本/紙本-讀書會導讀/` | `book.ts` | 無 | 9 | `#/themes/paper` |

下面每一頁的「元件」欄就是 `slides.ts` 裡 `render` 用的名稱；它在哪個檔、改資料檔的哪個常數、容量多少，見 `patterns.md` 第四部分。

**刪頁的通則**（五份範本都一樣）：

1. 把 `steps` 裡那一筆整段刪掉。
2. 把 `slides.ts` 最上面 `import` 裡那一頁專用的名字一起刪掉（下面每份範本的「刪頁」列了是哪幾個，有的頁還包括資料檔的名字）。
   不刪的話 `pnpm lint` 報 `no-unused-vars`，`pnpm build` 也會因為 `noUnusedLocals` 失敗。
3. 資料檔的常數、輔助檔、`demos.tsx` 與 `diagrams.tsx` 裡沒用到的元件都**留著**（export 出去的沒用到不會報錯）。
   資料常數與輔助檔只有在用到它的元件也一起刪掉之後才能刪：單獨刪，`demos.tsx` 會報 `has no exported member` 或 `Cannot find module`，那份簡報整份打不開。
4. 想連 `demos.tsx`、`diagrams.tsx` 的程式一起清掉（選做）：進化第 5 頁與紙本第 7 頁下面列了完整清單。其他頁先刪掉那個元件，
   跑 `tsc`，把它列出的「沒用到」（`is declared but its value is never read`、`is declared but never used`）的名字一個一個拿掉：
   import 裡的名字、沒有 export 的小零件與常數，重複到沒有錯誤。資料檔的常數最後再刪，只刪在整個資料夾搜尋只剩它自己定義那一處的名字，
   刪完再跑一次 `tsc`，照樣拿掉它列出的名字（例如資料檔最上面 import 的型別）。
5. 刪完跑 `npx tsc -p tsconfig.app.json --noEmit`，沒有錯誤才算刪乾淨。

### 進化：我的 AI 開發工作流（`evolve`，9 頁）

故事線：以前 vs 現在 → 工作流全貌（五個階段）→ 照圖上的號碼 1 需求、2–3 規劃與實作、4 驗證、5 回顧各講一頁 → 成果 → 總結。
第 4～7 頁的頁名前面的數字，就是第 3 頁圖解上的號碼。

| # | id | 頁名 | 版型 | 元件 | 內容 |
| --- | --- | --- | --- | --- | --- |
| 1 | `cover` | 開場 | `title` | | kicker、主標、一句話，署名寫在 `byline`（講者・身分・場合・日期），右邊素材 |
| 2 | `before-after` | 以前 vs 現在 | `demo` | BeforeAfterDemo | 四組「以前 → 現在」的成對卡 |
| 3 | `workflow` | 工作流全貌 | `diagram` | WorkflowDiagram | 需求、規劃、實作、驗證、回顧五個階段，兩道由我把關的關卡，兩條回頭路 |
| 4 | `prompt-compare` | 1 需求：說具體 | `demo` | PromptCompareDemo | 同一個需求三種說法，看 AI 第一句怎麼回、要猜幾處 |
| 5 | `agent-run` | 2–3 規劃與實作：關卡在我 | `demo` | AgentRunDemo | 終端機播放：讀專案、列計畫、停在關卡等我按允許、改檔、跑測試 |
| 6 | `checklist` | 4 驗證：交付前檢查 | `demo` | ShipChecklistDemo | 六項交付前檢查，全部勾完才出現「可以交付了」 |
| 7 | `rules-file` | 5 回顧：寫進規則檔 | `split` 1:1 | | 左邊 `CLAUDE.md`（`code`，標出四行），右邊四點說明這四行的作用 |
| 8 | `results` | 成果 | `demo` | ResultsDemo | 五件工作導入前後的時間：舊的劃掉、新的大字、一句為什麼（標示「示意」） |
| 9 | `closing` | 總結 | `title` | | 一句話總結、下一步、致謝 |

- **刪頁**：
  - 第 5 頁：時間不夠先刪這頁（第 3 頁的圖解已經講過關卡）。拿掉 `AgentRunDemo` 就好。
    `agent-run.ts` 要留著：`demos.tsx` 的 `AgentRunDemo` 還在 import 它，單獨刪掉這個檔，整份簡報會打不開。
    想連程式一起清掉（選做）：`demos.tsx` 刪掉 `AgentRunDemo`、`GateCard`、`RoleLine`、`RUN_PHASE_NAMES` 與 `import { useAgentRun } from './agent-run'` 那一行，
    `'./demo-data'` 的 import 拿掉 `RUN_` 開頭的名字，demo-kit 的 import 拿掉 `AppWindow`、`Badge`、`FileTile`、`PhaseBar`、`TermLine`、`type AskChoice`；
    做完這些才刪 `agent-run.ts`。`demo-data.ts` 裡 `RUN_` 開頭的常數也可以一起刪，刪了 `RUN_FILES` 的話，`demo-data.ts` 最上面 import 的 `FileState` 也要拿掉（只有它用到）。
  - 第 7 頁：沒有寫規則檔的習慣時刪，不用拿掉任何 import。
  - 第 2、4、6、8 頁：分別拿掉 `BeforeAfterDemo`、`PromptCompareDemo`、`ShipChecklistDemo`、`ResultsDemo`。
  - 第 3 頁：拿掉 `WorkflowDiagram`（整行 `import ... from './diagrams'`；`diagrams.tsx` 就沒有別人用了，留著或刪掉都可以）。
    第 4～7 頁的頁名號碼是對著這張圖的，刪了它就把號碼一起拿掉。
- 第 7 頁的 `CLAUDE.md` 是 `language: 'markdown'`：檔名、路徑、指令要包反引號，不然 `*`、`**` 會被當成斜體、粗體。
- **適合改成**：成果發表、工具介紹、課程期末分享、「我怎麼用 AI 寫程式」的經驗談；
  任何「以前 → 流程 → 實作 → 驗證 → 成果」的故事都套得上。

### 專業：專題提案（`pro`，10 頁）

故事線：結論先講 → 問題 → 目標 → 架構 → 運作 → 時程 → 預算 → 風險 → 請求決策。

| # | id | 頁名 | 版型 | 元件 | 內容 |
| --- | --- | --- | --- | --- | --- |
| 1 | `cover` | 提案 | `demo` | ProCoverDemo | 左邊題目與一句話價值，右邊一欄提案資訊（提案人、對象、日期，就是署名）；公司名稱與數字皆為示意 |
| 2 | `summary` | 結論先講 | `demo` | SummaryDemo | 三張結論卡加一條請求，每張卡可以跳到佐證頁 |
| 3 | `problem` | 問題背景 | `split` 1:1 | PainPointsDemo（左）、ProblemStatsDemo（右） | 左邊四個痛點，右邊一個大數字，點分類看最常被問的三題 |
| 4 | `kpi` | 目標與 KPI | `table` | | 五個指標：現在、上線三個月後的目標（重點格用 `accent`）、怎麼量 |
| 5 | `architecture` | 解決方案架構 | `split` 3:2 | ArchitectureDiagram（左） | 左邊六個元件的架構圖，右邊 `answer.ts（示意）`（標出門檻判斷那幾行） |
| 6 | `flow` | 回答一個問題 | `demo` | AnswerFlowDemo | 一個問題怎麼被回答：六步播放，兩個範例問題（直接回覆／轉真人） |
| 7 | `timeline` | 時程 | `demo` | TimelineDemo | 16 週甘特圖、四個里程碑，點一個看交付物與驗收標準 |
| 8 | `budget` | 預算與資源 | `split` 3:2 | BudgetTableDemo（左）、BudgetDiagram（右） | 左邊預算明細表（合計自動算），右邊圓環圖 |
| 9 | `risk` | 風險與對策 | `demo` | RiskDemo | 五項風險，切換「執行對策前／後」看等級降下來 |
| 10 | `decision` | 請求決策 | `demo` | DecisionDemo | 大標加兩張並排的決議卡 |

- **刪頁**：
  - 第 5、6 頁講同一件事的兩個角度，時間不夠留一頁。刪第 5 頁拿掉 `ArchitectureDiagram`；刪第 6 頁拿掉 `AnswerFlowDemo`；
    兩頁都刪再拿掉 `THRESHOLD`（只有這兩頁的導言與程式碼用到它）。
  - 第 8 頁：學生專題沒有預算時刪，拿掉 `BudgetTableDemo`、`BudgetDiagram`。第 2 頁的導言（用到 `BUDGET_TOTAL`）、
    結論卡裡講投入的那一張、第 10 頁的決議也提到預算，要一起改字；第 2 頁導言不再用 `BUDGET_TOTAL` 時，import 裡的它也拿掉。
  - 第 9 頁：內部報告可以省，對外提案建議保留。拿掉 `RiskDemo`。
  - 第 3 頁可以只留一欄：把 `split` 改成 `{ kind: 'demo', render: ProblemStatsDemo, bare: true }`，拿掉 `PainPointsDemo`（或反過來）。
- 第 2 頁「看依據」按鈕：`proposal-data.ts` 裡 `SUMMARY[].target` 與 `ASK.target` 寫的是頁的 id，不是頁碼。
  刪頁、調頁序都不用改；目標頁被刪掉，那顆按鈕自己藏起來。只有改了某一頁的 `id` 時，`target` 要跟著改。
- **適合改成**：專題提案、期末報告、向主管或評審要資源、新功能或新工具的導入提案、創業點子。
  已經做完的專題，把第 6～9 頁換成實際成果、Demo、困難與解法、下一步。

### 輕鬆：30 天 AI 學習心得（`casual`，10 頁）

故事線：為什麼開始 → 過程 → 踩坑 → 方法 → 作品 → 前後對照 → 台下一起來 → 收穫 → 謝謝。

| # | id | 頁名 | 版型 | 元件 | 內容 |
| --- | --- | --- | --- | --- | --- |
| 1 | `cover` | 開場 | `demo` | CoverDemo | 大標加三張便利貼彈進來；署名是 `content.ts` 的 `COVER.speaker` 與 `COVER.event` |
| 2 | `why` | 我為什麼開始 | `split` 3:2 | ChallengeDemo（右） | 左邊四個開始的理由（`points`），右邊一張「30 天挑戰書」 |
| 3 | `timeline` | 30 天時間軸 | `demo` | TimelineDemo | 四週時間軸加信心曲線，點一週看做了什麼、卡在哪、怎麼過的 |
| 4 | `pitfalls` | 我踩過的坑 | `demo` | PitfallsDemo | 三張翻牌卡：先猜，再翻開看後來怎麼了 |
| 5 | `prompts` | 我最常用的三個提示詞 | `demo` | PromptsDemo | 開工前、卡住時、收尾時三段提示詞，按「複製」帶走 |
| 6 | `first-tool` | 我的第一個小工具 | `split` 3:2 | StreakDemo（右） | 左邊小工具的程式碼 `StudyStreak.tsx`（亮起我補的三行），右邊跑起來的樣子 |
| 7 | `before-after` | 第 1 天 vs 第 30 天 | `table` | | 六件事，第 1 天與第 30 天的我各怎麼做 |
| 8 | `quiz` | 小測驗 | `demo` | QuizDemo | 三題單選小測驗，選完馬上對答案，最後計分 |
| 9 | `takeaways` | 收穫與下一步 | `split` 1:1 | NextStepsDiagram（右） | 左邊帶走的四件事，右邊接下來 30 天的路線圖 |
| 10 | `thanks` | 謝謝 | `demo` | ThanksDemo | 跟封面呼應的大標與三張便利貼（第一張是共筆網址，記得換成自己的連結） |

- **刪頁**（時間不夠時依序刪）：
  - 第 6 頁：同時刪掉 `slides.ts` 上面的 `STREAK_CODE` 常數，以及 import 裡的 `StreakDemo`。
  - 第 7 頁：只刪 `steps` 裡那一筆。
  - 第 8 頁：拿掉 `QuizDemo`。
  - 第 9 頁右邊的路線圖不想要：把 `right` 改成 `points`，拿掉 `NextStepsDiagram`。
  - 封面、時間軸、踩過的坑、謝謝是骨架，建議留著。
- 第 6 頁換成自己的程式碼時，右邊的 StreakDemo 也要跟著換，或把右半邊改成 `points`
  （`STREAK_CODE` 的 `highlightLines`、`content.ts` 的 `STREAK.added` 與 `STREAK_TEXT` 的行號三處要一致）。
- **適合改成**：學習心得、課程結業分享、社群小聚、輕鬆的讀書會、「我學某個工具的一個月」。

### 開發者：Lightning Talk（`dev`，9 頁）

故事線：主張 → 問題 → 規格 → 現場 Demo → 跟 AI 分工 → 架構 → 核心程式碼 → 效能 → 收穫。
架構（全貌）放在程式碼（細節）前面，程式碼頁的 `Promise.all` 直接接到效能頁。

| # | id | 頁名 | 版型 | 元件 | 內容 |
| --- | --- | --- | --- | --- | --- |
| 1 | `cover` | 開場 | `title` | | 講題、主張、工具的一句話說明；署名寫在 `byline`（由 `talk-data.ts` 的 `TALK` 組成：講者、帳號、場合、日期） |
| 2 | `problem` | 問題 | `split` 3:2 | CostCard（右） | 左邊每週重複的步驟（`points`），右邊一個大數字：一週花多少時間（示意），下面接每一步的分鐘數與長條 |
| 3 | `spec` | 規格 | `split` 3:2 | | 左邊 `help.ts`（先寫 `--help` 當規格），右邊寫規格的四個原則 |
| 4 | `live-demo` | 現場 Demo | `demo` | TerminalDemo | 選一個指令，終端機逐行跑，右邊看寫出了什麼檔 |
| 5 | `pairing` | 我和 AI 的分工 | `demo` | SpecMapDemo | 點一段規格，看 AI 照著寫的行與自己多補的行 |
| 6 | `architecture` | 架構 | `diagram` | PipelineDiagram | 五個步驟、五個檔案的管線圖，只有一步要連網路 |
| 7 | `code` | 核心程式碼 | `demo` | CodeTour | `summarize.ts` 大字導覽，點右邊一段說明，左邊標出對應的行 |
| 8 | `performance` | 效能 | `demo` | PerfDemo | 切換改寫前／後，看每一步花幾秒（示意） |
| 9 | `takeaways` | 收穫與 Q&A | `split` 3:2 | Takeaways（左）、QaCard（右） | 左邊帶回去的四件事，右邊 Q&A 卡與程式碼網址（可以一鍵複製；`TALK.repo` 留空字串時那一塊不顯示） |

- **刪頁**：
  - 第 5 頁：拿掉 `SpecMapDemo`。
  - 第 8 頁：拿掉 `PerfDemo`。第 9 頁第 4 張卡的百分比照樣會算，不用改。
  - 第 3 頁與第 7 頁可以二選一：刪第 7 頁時拿掉 `CodeTour`；刪第 3 頁不用拿掉任何 import。
  - 第 6 頁：拿掉 `PipelineDiagram`（`import ... from './diagrams'` 整行）。
  - 這份範本沒有跳頁按鈕，刪頁、調頁序都不會讓別頁壞掉。
- 沒有公開的程式碼網址時，`talk-data.ts` 的 `TALK.repo` 改成空字串：QaCard 的網址那一塊（小標、網址、複製鈕）整塊不顯示，不用改 `demos.tsx`。
  沒有帳號時 `TALK.handle` 也留空字串，講者卡與封面署名行都會略過它。
- 5 分鐘的 Lightning Talk 照上面的 5 分鐘版：留封面、問題、核心程式碼、現場 Demo、Q&A，再視需要加一頁數字，共 5～6 頁。
- **適合改成**：Lightning Talk、技術分享、side project 介紹、CLI 或 API 工具發表、程式碼導覽、Demo Day。

### 紙本：讀書會導讀（`paper`，9 頁）

故事線：今天的範圍 → 先唸三句金句 → 對齊定義 → 看關係 → 看範例 → 自己試 → 討論 → 收回結論與下次預告。

| # | id | 頁名 | 版型 | 元件 | 內容 |
| --- | --- | --- | --- | --- | --- |
| 1 | `cover` | 開場 | `split` 3:2 | BookCover（右） | 左邊 `title`（第幾次聚會、這次的主題、範圍；署名寫在 `byline`，來自 `book.ts` 的 `SESSION.byline`），右邊純 CSS 畫的書封 |
| 2 | `scope` | 今天的範圍 | `split` 3:2 | TocDiagram（右） | 左邊先回顧、再讀三章（條列由 `CHAPTERS` 自動產生），右邊全書目錄標出今天的章節 |
| 3 | `quotes` | 書中金句 | `demo` | QuoteCarousel | 三句金句的大字引言卡，附出處與導讀筆記 |
| 4 | `concepts` | 核心概念 | `table` | | 一個概念一列：名字、一句話定義、書中的例子，整張由 `book.ts` 的 `CONCEPTS` 產生 |
| 5 | `relations` | 概念之間的關係 | `diagram` | ConceptMapDiagram | `CONCEPTS` 照順序排成一圈，箭頭上寫每個概念的 `next`，最後一個用虛線指回第一個（回頭檢查） |
| 6 | `rewrite` | 範例對照 | `split` 2:3 | | 左邊 `改寫前.md`（一句話交辦、AI 交回來的結果、少了哪四段）、右邊 `改寫後.md`（四段改寫）兩個 `code` 並排；程式碼框撐滿整欄，兩段行數要接近 |
| 7 | `missing-part` | 少了一段會怎樣 | `demo` | PromptCheck | 四個開關：關掉任何一段，看 AI 從哪裡開始猜（這本虛構書專用，換書通常整頁刪掉） |
| 8 | `discussion` | 討論題 | `demo` | DiscussionDeck | 三題討論題一題一題揭曉，可以展開延伸提示 |
| 9 | `next` | 結論與下次預告 | `split` 3:2 | NextMeeting（右） | 左邊帶回去的一句話與兩件事，右邊下次聚會卡 |

- **刪頁**：
  - 第 3 頁：拿掉 `QuoteCarousel`，以及 `./book` import 裡的 `QUOTES`（只有這一頁的導言用到它）。
  - 第 5 頁：拿掉 `ConceptMapDiagram`（`TocDiagram` 第 2 頁還要用，留著）。
  - 第 7 頁：這一頁是這本虛構書（提示工程）專用的「四段開關」，換書通常整頁刪掉，拿掉 `PromptCheck`。
    `book.ts` 的 `PROMPT_PARTS`、`CHECK_TEXT` 要留著：`demos.tsx` 的 `PromptCheck` 還在 import 它們，單獨刪掉整份簡報會打不開。
    它們不跟 `CONCEPTS` 連動，改概念不會影響這一頁。
    想連程式一起清掉（選做）：`demos.tsx` 刪掉 `PromptCheck`、`ALL_ON`、`ROW_GRID`、`ROWS_STYLE`，`'./book'` 的 import 拿掉 `PROMPT_PARTS`、`CHECK_TEXT`，
    demo-kit 的 import 拿掉 `StatusMark`、`Verdict`、`solidBg`、`solidFrame`、`thinFrame`、`tintBg`、`toneEdge`、`type StatusKind`；
    做完這些才刪 `book.ts` 的 `PROMPT_PARTS`、`CHECK_TEXT` 與型別 `PromptPart`。
  - 第 8 頁：拿掉 `DiscussionDeck`。
  - 這份範本沒有跳頁按鈕，刪頁、調頁序都不會讓別頁壞掉。
- **核心概念的數量跟書走**：`CONCEPTS` 是一個陣列，一個概念一筆（名字、英文、章號、顏色、定義、例子、關係圖的小字 `gist` 與箭頭上的字 `next`）。
  書裡有幾個就寫幾筆，**3～6 個**；第 4 頁的表格與第 5 頁的關係圖都照它產生（3 個排成上 2 下 1、4 個上 2 下 2、5 個上 3 下 2、6 個上 3 下 3），
  改名、增減、調順序都只改 `book.ts`，`slides.ts`、`diagrams.tsx` 不用動。概念之間不是一個循環時，最後一個的 `next` 留空字串就不會繞回來。
  超過 6 個：挑今天要講的 6 個，或拆成兩頁。
- `CHAPTERS` 的 `status` 會自動決定第 2 頁的條列與「今天讀幾章」、封面的範圍、第 9 頁的下次範圍與「認領導讀」，改目錄就好。
  目錄最多 8 章：全書超過 8 章時只列跟今天有關的前後幾章（`no` 照原書章號），並把 `TOC_TEXT.count` 改成全書章數（例如「全書 22 章」）。
- ⚠ 書是虛構的：換成真的書時，`book.ts` 的 `BOOK.fictionNote` 改成空字串（封面的「虛構範例」標籤與左邊那行 ※ 說明會一起消失）；
  引文照原書一字不改並附頁碼，螢光筆的 `mark` 也要是原文裡一字不差的一段。
- 頁碼還沒查到（手邊沒有書）就寫 `0`：畫面上不顯示（目錄不畫頁碼、金句卡片的標頭改顯示章節、下次範圍不接「p.○ 起」），
  並列進待補清單，不要自己編一個頁碼。
- 英文書：書名每行約 11 個字母（`titleLines` 最多 3 行）；英文引文每行約 34 個字母（含空格），`QUOTE_TEXT` 的引號改成 “ ”。
- 第 6 頁是 `language: 'markdown'`：路徑與 glob（`src/**`、`*.tsx`）要包反引號。
- **適合改成**：讀書會導讀、文章或官方文件導讀、規格說明、知識整理、長篇的概念講解。
