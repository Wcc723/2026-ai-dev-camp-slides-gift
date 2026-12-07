/**
 * ─────────────────────────────────────────────────────────────
 * 主題範本〈開發者〉：Lightning Talk：用 Claude Code 寫一個 CLI
 * ─────────────────────────────────────────────────────────────
 *
 * 適合的場合
 *   技術分享、Lightning Talk（5～10 分鐘）、程式碼導覽、Demo Day。
 *   故事線是「主張 → 問題 → 規格 → 現場 Demo → 怎麼跟 AI 分工 → 架構 → 核心程式碼 → 效能 → 收穫」：
 *   封面先講主張，架構（全貌）放在程式碼（細節）前面，程式碼頁的 Promise.all 直接接到效能頁。
 *   範例是虛構的小工具 notes-cli（把每天的開發筆記整理成週報）。
 *
 * 這份範本有 9 頁：
 *   1 開場、2 問題、3 規格、4 現場 Demo、5 我和 AI 的分工、
 *   6 架構（圖解）、7 核心程式碼（導覽）、8 效能、9 收穫與 Q&A
 *
 * 怎麼建立你自己的一份
 *   用 pnpm new-deck 複製，不要手動複製資料夾：
 *     pnpm new-deck --from dev --name 我的分享 --route my-talk --title "我的分享標題"
 *   它會改好 import 路徑、標題、元件名稱，並加上路由與首頁卡片。
 *   （手動複製到不同深度的資料夾，'../../../' 開頭的 import 會整排斷掉。）
 *
 * 字在哪裡改（只有這兩個檔，demos.tsx、diagrams.tsx 不用動）
 *   - 這個檔 slides.ts：簡報標題 slideTitle、頁首第二段 slideSubtitle、每一頁的頁首（title）、
 *     導言（description，一行就好）、封面（kicker、heading、lead、byline）、第 2、3 頁的條列與第 3 頁的程式碼。
 *   - talk-data.ts：互動頁與圖解裡的每一個字（標題、標籤、按鈕、單位、圖例、SVG 裡的字），
 *     講者與工具名稱 TALK、終端機的指令與輸出、各頁的程式碼、效能數字。
 *     依頁分組，每一組上面都寫了是第幾頁用的、最多放幾項、每項幾個字。
 *   - 沒有公開的程式碼網址：TALK.repo 留空字串，第 9 頁 Q&A 卡的網址那一塊（小標、網址、複製鈕）整塊不顯示；
 *     沒有帳號：TALK.handle 留空字串，講者卡與封面的署名行都會略過它。
 *   ⚠ 改了 CLI_TS 的行數，記得同步改 SPEC_PIECES[0] 的 startLine 與 owners 行號；
 *     改了 SUMMARIZE_TS 的行數，記得同步改 CODE_TOUR 的 lines 與 PROMISE_ALL_LINES。
 *   版面要換：body.kind 換成別的版型（九種版型見 src/types/slide.ts）。
 *
 * 哪幾頁可以刪（刪頁＝把 steps 裡那一筆整段拿掉，再把下面 import 用不到的名字一起刪掉）
 *   - 第 5 頁「分工」：一起刪 import 的 SpecMapDemo。
 *   - 第 8 頁「效能」：一起刪 import 的 PerfDemo。第 9 頁第 4 張卡的 98% 還會照算，不用改。
 *   - 第 3 頁「規格」與第 7 頁「核心程式碼」可以二選一：刪第 7 頁時一起刪 CodeTour；
 *     刪第 3 頁不用拿掉任何 import。
 *   - 第 6 頁「架構」：一起刪 PipelineDiagram（整行 import ... from './diagrams'）。
 *   talk-data.ts 的常數、code-theme.ts、demos.tsx 與 diagrams.tsx 裡沒用到的元件都留著（沒用到不會出錯）。
 *   資料常數只有在 demos.tsx、diagrams.tsx 裡用到它的元件也一起刪掉之後才能刪：
 *   單獨刪，那兩個檔會找不到它，整份簡報打不開。
 *   想連程式一起清（選做）：先刪掉那個元件，跑 tsc，把它列出的「declared but never read」
 *   「declared but never used」的名字（只有它用到的小零件、常數、import 裡的名字）一個一個拿掉，重複到沒有錯誤；
 *   資料檔的常數最後再刪，只刪在整個資料夾搜尋只剩自己定義那一處的名字，刪完再跑一次 tsc 照樣處理。
 *   這份範本沒有「跳到第幾頁」的按鈕，刪頁、調頁序都不會讓別頁壞掉。
 *   刪完跑 npx tsc -p tsconfig.app.json --noEmit 確認沒有錯誤。
 *
 * 要換主題
 *   改下面這一行 slideTheme：'evolve' | 'pro' | 'casual' | 'dev' | 'paper'。
 *   只想先看看別套長怎樣，不必改程式：網址加 ?theme=casual，或從課程選單切換。
 */
import type { Step } from '../../../types/slide';
import type { ThemeId } from '../../../themes';
import {
  CodeTour,
  CostCard,
  PerfDemo,
  QaCard,
  SpecMapDemo,
  Takeaways,
  TerminalDemo,
} from './demos';
import { PipelineDiagram } from './diagrams';
import { NOTES, TALK } from './talk-data';

/** 簡報標題：頁首左邊、首頁卡片、課程選單都顯示它 */
export const slideTitle = 'Lightning Talk：用 Claude Code 寫一個 CLI';
/**
 * 頁首第二段：每一頁的頁首會顯示「簡報名稱 · 這一行」，寫場合或講者（例如「團隊技術分享」）。
 * 不需要就留空字串。pnpm new-deck 建立時會清空，記得填上你的場合。
 */
export const slideSubtitle = '團隊技術分享';

/** 這份簡報的主題（src/themes/index.ts）。網址加 ?theme= 可以臨時換別套預覽 */
export const slideTheme: ThemeId = 'dev';

export const steps: Step[] = [
  /*
   * 1 ── 開場：title 版型。lead 第一行講主張、第二行講工具，
   * byline（底部那一行小字）是講者・場合・日期，字在 talk-data.ts 的 TALK。
   * 素材從 src/assets/svg/ 的 12 個裡挑。
   */
  {
    id: 'cover',
    title: '開場',
    body: {
      kind: 'title',
      kicker: 'Lightning Talk · 5 分鐘',
      heading: '用 Claude Code 寫一個 CLI',
      lead: [TALK.claim, `${TALK.tool}：${TALK.pitch}`],
      // 沒有帳號（TALK.handle 空字串）時只接名字，不會多出空格
      byline: [`${TALK.speaker} ${TALK.handle}`.trim(), TALK.event, TALK.date]
        .filter(Boolean)
        .join(' · '),
      assetId: 'terminal-tools',
    },
  },

  /* 2 ── 問題：split 左邊條列、右邊大數字卡。同一張清單只用一種強調色，靠 01～04 編號區分 */
  {
    id: 'problem',
    title: '問題',
    description: '週報不難寫，難的是每週都要從頭整理一次。',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'points',
        heading: '每週五下午的例行公事',
        items: [
          {
            text: `打開 ${NOTES.files} 個筆記檔，一則一則看`,
            note: 'notes/ 底下一天一個檔，一週 20 幾則',
            accent: 'coral',
          },
          {
            text: '挑出做完的事，複製到週報',
            note: '同一件事常常連寫好幾天，還要自己合併',
            accent: 'coral',
          },
          {
            text: '改成主管要的格式，再寫一段摘要',
            note: '完成、進行中、卡住，每週都要重排一次',
            accent: 'coral',
          },
          {
            text: '最怕的是：週一的筆記被漏掉',
            note: '檔案一多，總有一兩則沒看到',
            accent: 'coral',
          },
        ],
      },
      right: { kind: 'demo', render: CostCard, bare: true },
    },
  },

  /* 3 ── 規格：程式碼放左邊、原則放右邊 */
  {
    id: 'spec',
    title: '規格',
    description: '動手之前，先把 --help 寫出來：它就是給 AI 的規格。',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: {
        kind: 'code',
        blocks: [
          {
            language: 'typescript',
            filename: 'help.ts',
            code: `// ${TALK.tool} 的規格：先寫出 --help，再交給 Claude Code 實作
export const help = {
  name: '${TALK.tool}',
  about: '把每天的開發筆記整理成週報',
  commands: {
    add: '新增一則今天的筆記',
    week: '把這週的筆記整理成週報',
  },
  options: {
    '--since <date>': '從哪一天開始算（預設本週一）',
    '--dry-run': '只印在終端機，不寫檔',
    '--out <dir>': '週報放哪裡（預設 reports/）',
    '-h, --help': '顯示這段說明',
  },
} as const;`,
            highlightLines: [5, 6, 7, 8],
          },
        ],
      },
      right: {
        kind: 'points',
        heading: '寫規格的四個原則',
        items: [
          {
            text: '先寫 --help，再寫程式',
            note: '說明寫不出來的功能，先不要做',
            accent: 'acid',
          },
          {
            text: '指令越少越好',
            note: 'add 記一筆、week 出週報，就這兩個',
            accent: 'acid',
          },
          {
            text: '預設值讓人不用想',
            note: '不加參數就是「這週、寫到 reports/」',
            accent: 'acid',
          },
          {
            text: '附一個真實的輸入範例',
            note: '貼一行筆記給它看：[x] 登入頁加上驗證',
            accent: 'acid',
          },
        ],
      },
    },
  },

  /* 4 ── 現場 Demo：demo 版型 + bare（範例自己決定背景）。指令、輸出、右邊預覽的字在 talk-data.ts 第 4 頁那一組 */
  {
    id: 'live-demo',
    title: '現場 Demo',
    description: '選一個指令跑跑看：終端機印了什麼、右邊寫出了什麼檔。',
    body: { kind: 'demo', render: TerminalDemo, bare: true },
  },

  /* 5 ── 分工：我寫的規格 ↔ AI 寫的程式（talk-data.ts 的 SPEC_PIECES、SPEC_TEXT） */
  {
    id: 'pairing',
    title: '我和 AI 的分工',
    description: '我只寫 4 段規格。點一段，看 AI 寫成哪幾行、自己多補了什麼。',
    body: { kind: 'demo', render: SpecMapDemo, bare: true },
  },

  /* 6 ── 架構：diagram 版型。先看全貌，下一頁再看細節。圖上的字在 talk-data.ts 的 STAGES、PIPELINE_TEXT */
  {
    id: 'architecture',
    title: '架構',
    description: '五個步驟、五個檔案，只有一步需要連網路。',
    body: { kind: 'diagram', render: PipelineDiagram },
  },

  /*
   * 7 ── 核心程式碼：大字的程式碼導覽（talk-data.ts 的 SUMMARIZE_TS、CODE_TOUR、TOUR_TEXT）。
   * 要純粹貼程式碼，改用 code 版型，多個 block 會自動變分頁。
   */
  {
    id: 'code',
    title: '核心程式碼',
    description: 'summarize.ts：三組筆記同時送出，這一段決定了快慢。',
    body: { kind: 'demo', render: CodeTour, bare: true },
  },

  /* 8 ── 效能：前後對照的長條圖（talk-data.ts 的 STAGES 秒數、PERF、PERF_TEXT） */
  {
    id: 'performance',
    title: '效能',
    description: '切換改寫前後，看時間都花在哪一步。',
    body: { kind: 'demo', render: PerfDemo, bare: true },
  },

  /* 9 ── 收穫與 Q&A：split 左邊 2×2 卡片、右邊自訂卡片（talk-data.ts 的 TAKEAWAYS、QA） */
  {
    id: 'takeaways',
    title: '收穫與 Q&A',
    description: '四件事帶回去，接著開放提問。',
    body: {
      kind: 'split',
      ratio: '3:2',
      left: { kind: 'demo', render: Takeaways, bare: true },
      right: { kind: 'demo', render: QaCard, bare: true },
    },
  },
];
