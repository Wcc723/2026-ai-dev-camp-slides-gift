/**
 * ─────────────────────────────────────────────────────────────
 *  主題範本：我的 AI 開發工作流（主題「進化」evolve）
 * ─────────────────────────────────────────────────────────────
 *
 * 適合什麼場合
 *   課程期末的成果發表、讀書會或社群的工具介紹、團隊內部分享
 *   「我怎麼用 AI 寫程式」。講者是你自己，內容是你導入 AI coding 工具前後的改變。
 *   一頁講一件事，九頁大約 10 到 15 分鐘。
 *
 * 故事線
 *   第 3 頁的圖解是五個階段：1 需求、2 規劃、3 實作、4 驗證、5 回顧。
 *   第 4 到 7 頁照這個順序各講一段，頁名前面的數字就是圖解上的號碼，台下對得起來。
 *
 * 怎麼建立你自己的一份
 *   在專案根目錄跑 pnpm new-deck（說明：pnpm new-deck --help），例如
 *     pnpm new-deck --from evolve --name 期末分享 --route final-share --title "我的 AI 開發工作流"
 *   它會把這個資料夾複製到 src/decks/<名稱>/、修好 import 路徑、改元件名稱、加路由和首頁卡片。
 *   不要手動複製：這裡的 import 寫的是 ../../../（三層），複製到 src/decks/ 底下要改成 ../../，
 *   漏改一個就整頁打不開。
 *
 * 字在哪裡改
 *   - 這個檔案（slides.ts）：slideTitle、slideSubtitle、每一頁的頁名 title 與導言 description，
 *     以及一般版型頁的內容：第 1 頁開場、第 7 頁的 CLAUDE.md 與四個重點、第 9 頁總結。
 *   - demo-data.ts：第 2、4、5、6、8 頁的互動頁與第 3 頁圖解上的每一個字，
 *     連按鈕、標籤、單位都在那裡，照頁分段。也寫了每一頁的容量（最多幾項、每項幾個字）。
 *   - demos.tsx、diagrams.tsx、agent-run.ts：只管怎麼畫，換題材不用動。
 *   導言 description 只寫這一頁的結論；「按上面的膠囊切換」這類操作提示寫在每一頁上方的註解，講的時候口頭帶。
 *   成果的數字一律標「示意」（demo-data.ts 的 RESULTS_NOTE），換成你自己的紀錄之後再拿掉。
 *
 * 寫 markdown 的地方要注意
 *   第 7 頁的 CLAUDE.md 是 language: 'markdown' 的程式碼，* 與 ** 會被當成強調（斜體、粗體）。
 *   檔名、路徑、指令（例如 `src/**`、`pnpm test`）一律包反引號，才不會整段被當成粗體。
 *   一般文字欄位（title、description、points）不解析 markdown，**粗體** 會原樣顯示星號，不要用。
 *
 * 哪幾頁可以刪（整段刪掉，再把 import 裡用不到的名字一起拿掉，不然 build 會失敗）
 *   - 第 5 頁「2–3 規劃與實作：關卡在我」：時間不夠時先刪這頁，第 3 頁的圖解已經講過關卡。
 *     拿掉 import 裡的 AgentRunDemo 就好。agent-run.ts 要留著：demos.tsx 的 AgentRunDemo 還在 import 它，
 *     單獨刪掉這個檔，整份簡報會打不開。
 *     想連程式一起清掉（選做）：demos.tsx 刪掉 AgentRunDemo、GateCard、RoleLine、RUN_PHASE_NAMES
 *     與 import { useAgentRun } from './agent-run' 那一行，'./demo-data' 的 import 拿掉 RUN_ 開頭的名字，
 *     demo-kit 的 import 拿掉 AppWindow、Badge、FileTile、PhaseBar、TermLine、type AskChoice；
 *     做完這些才刪 agent-run.ts。demo-data.ts 裡 RUN_ 開頭的常數也可以一起刪，
 *     刪了 RUN_FILES 的話，demo-data.ts 最上面 import 的 FileState 也要拿掉（只有它用到）。
 *   - 第 7 頁「5 回顧：寫進規則檔」：沒有寫 CLAUDE.md 的習慣時刪。這一頁不用拿掉任何 import。
 *   - 第 2、4、6、8 頁也能刪，分別拿掉 BeforeAfterDemo、PromptCompareDemo、ShipChecklistDemo、ResultsDemo。
 *   - 第 3 頁刪掉時拿掉 WorkflowDiagram（整行 import ... from './diagrams'）。diagrams.tsx 就沒有別人用了，
 *     留著或刪掉都可以；第 4 到 7 頁頁名前面的號碼是對著這張圖的，記得一起拿掉。
 *   demo-data.ts 的常數、demos.tsx 與 diagrams.tsx 裡沒用到的元件都留著，不會報錯（沒用到的 export 不算錯）。
 *   資料常數與 agent-run.ts 只有在 demos.tsx、diagrams.tsx 裡用到它的元件也一起刪掉之後才能刪：
 *   單獨刪，那兩個檔會找不到它，整份簡報打不開。
 *   其他頁也想連程式一起清（選做）：先刪掉那個元件，跑 tsc，把它列出的「declared but never read」
 *   「declared but never used」的名字（只有它用到的小零件、常數、import 裡的名字）一個一個拿掉，重複到沒有錯誤；
 *   資料檔的常數最後再刪，只刪在整個資料夾搜尋只剩自己定義那一處的名字，刪完再跑一次 tsc 照樣處理。
 *   刪完跑一次 npx tsc -p tsconfig.app.json --noEmit，沒有錯誤才算刪乾淨。
 *
 * 要換主題
 *   改下面 slideTheme 那一行：'evolve' | 'pro' | 'casual' | 'dev' | 'paper'。
 *   想先看看：網址後面加 ?theme=dev（或從左上角選單切換），不會改到程式碼。
 *   所有頁面在五套主題下都驗過溢出與對比。
 *
 * 上台前
 *   教室投影機如果是 4:3（例如 1024×768），整頁會依寬度縮到約一半。
 *   上台前把瀏覽器縮成那個大小看一次，字太小的頁就拆成兩頁。
 */
import type { Step } from '../../../types/slide';
import type { ThemeId } from '../../../themes';
import {
  AgentRunDemo,
  BeforeAfterDemo,
  PromptCompareDemo,
  ResultsDemo,
  ShipChecklistDemo,
} from './demos';
import { WorkflowDiagram } from './diagrams';

/** 簡報名稱：首頁卡片與每一頁的頁首都會顯示 */
export const slideTitle = '我的 AI 開發工作流';
/**
 * 場合或講者，寫一行就好。頁首會顯示：簡報名稱 · 這一行（例如「我的 AI 開發工作流 · 期末成果分享」）。
 * pnpm new-deck 建立時會清空，空字串就只顯示簡報名稱。
 */
export const slideSubtitle = '期末成果分享';

/** 這份簡報的主題（src/themes/index.ts）。網址加 ?theme= 可以臨時換別套預覽 */
export const slideTheme: ThemeId = 'evolve';

export const steps: Step[] = [
  /*
   * 1. 開場：kicker 是活動名稱，lead 是一句話說明這份分享，
   *    byline 是署名（講者・身分・場合・日期），釘在文字欄最下面。
   *    頁名 title 會顯示在頁首，寫給台下看的字（不要寫「封面」）。
   */
  {
    id: 'cover',
    title: '開場',
    body: {
      kind: 'title',
      kicker: 'AI 開發進化營・成果分享',
      heading: '我的 AI 開發工作流',
      lead: '從「叫 AI 幫我寫」，到「讓 AI 照我的流程做」。',
      byline: '林小安・前端工程師・導入 Claude Code 三個月・2026 年 12 月',
      assetId: 'codex-mode',
    },
  },

  /* 2. 以前 vs 現在：左右成對的「以前 → 現在」，字在 demo-data.ts 的 BEFORE_AFTER */
  {
    id: 'before-after',
    title: '以前 vs 現在',
    description: '同樣是寫一個小功能，以前跟現在差在哪。',
    body: { kind: 'demo', render: BeforeAfterDemo, bare: true },
  },

  /* 3. 工作流全貌：五個階段的字在 demo-data.ts 的 WORKFLOW_STAGES */
  {
    id: 'workflow',
    title: '工作流全貌',
    description: '五個階段，兩道關卡由我把關，做完一輪再回到起點。',
    body: { kind: 'diagram', render: WorkflowDiagram },
  },

  /*
   * 4. 需求：提示詞前後對照。三個版本的字在 demo-data.ts 的 PROMPT_LEVELS。
   *    操作：按上方「模糊／加背景／具體」切換，右上角的數字會從 4 降到 0。
   */
  {
    id: 'prompt-compare',
    title: '1 需求：說具體',
    description: '需求越具體，AI 要猜的地方從 4 處降到 0 處。',
    body: { kind: 'demo', render: PromptCompareDemo, bare: true },
  },

  /*
   * 5. 規劃與實作：播到「等我確認」會停住，按「允許」才繼續；按「先不要」是另一個結局。
   *    字在 demo-data.ts 的 RUN_*
   */
  {
    id: 'agent-run',
    title: '2–3 規劃與實作：關卡在我',
    description: 'AI 列完計畫會停下來，我按「允許」才動手。',
    body: { kind: 'demo', render: AgentRunDemo, bare: true },
  },

  /* 6. 驗證：交付前檢查。清單在 demo-data.ts 的 CHECK_ITEMS，操作是一項一項點 */
  {
    id: 'checklist',
    title: '4 驗證：交付前檢查',
    description: '每一項都點過，才算真的做完。',
    body: { kind: 'demo', render: ShipChecklistDemo, bare: true },
  },

  /*
   * 7. 回顧：寫進規則檔。換成你自己的 CLAUDE.md，highlightLines 標出你最想講的幾行（1 起算）。
   *    language 用 'markdown'：# 標題、- 清單會有語法色。注意 markdown 會把 * 與 ** 當成強調，
   *    檔名、路徑、指令（例如 src/**、pnpm test）一律包反引號，才不會被當成粗體。
   *    字級：14 行以內是 22px（一行太長放不下時退回 20px），15 到 16 行 20px，
   *    超過 16 行縮成 18px。容量：16 行以內，再多就該刪行了。
   */
  {
    id: 'rules-file',
    title: '5 回顧：寫進規則檔',
    description: '這一輪學到的寫進 CLAUDE.md，下一輪 AI 一開始就會先讀。',
    body: {
      kind: 'split',
      ratio: '1:1',
      left: {
        kind: 'code',
        blocks: [
          {
            language: 'markdown',
            filename: 'CLAUDE.md',
            code: `# 記帳小幫手：給 Claude 的規則

## 專案
- React 19 + Vite + TypeScript
- 套件一律用 \`pnpm\`，不要用 \`npm\`
- 元件放 \`src/components/\`，一個檔案一個元件

## 完成標準
- \`pnpm test\` 全部通過，才算完成
- 顏色只用 \`theme.css\` 的 token，不寫色碼

## 跟我合作
- 動手前先列計畫，等我說「可以」再改
- 一次只做一件事
- 改完列出動過的檔案
- 不確定就問我，不要自己猜`,
            highlightLines: [5, 9, 13, 15],
          },
        ],
      },
      right: {
        kind: 'points',
        heading: '最有感的四行',
        items: [
          {
            text: '指定工具',
            note: '第 5 行：不用每次提醒「用 pnpm」',
            accent: 'acid',
          },
          {
            text: '寫死完成標準',
            note: '第 9 行：AI 改完會自己跑測試',
            accent: 'acid',
          },
          {
            text: '先列計畫再動手',
            note: '第 13 行：實作那道關卡就是從這裡來的',
            accent: 'acid',
          },
          {
            text: '回報改了什麼',
            note: '第 15 行：交付前檢查才有憑有據',
            accent: 'acid',
          },
        ],
      },
    },
  },

  /* 8. 成果：換成你自己的紀錄，字在 demo-data.ts 的 RESULTS（時間都是示意） */
  {
    id: 'results',
    title: '成果',
    description: '三個月下來，哪一段變快了（數字為示意）。',
    body: { kind: 'demo', render: ResultsDemo, bare: true },
  },

  /* 9. 總結：一句話總結 + 下一步 */
  {
    id: 'closing',
    title: '總結',
    body: {
      kind: 'title',
      kicker: '一句話總結',
      heading: '規則寫下來，關卡守住',
      lead: [
        '下一步：這週挑一個小功能，從寫 CLAUDE.md 開始。',
        '謝謝大家，歡迎會後找我交流。',
      ],
      assetId: 'work-mode',
    },
  },
];
