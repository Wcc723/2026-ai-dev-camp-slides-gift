/**
 * 主題範本〈專題提案：AI 客服知識庫〉：「專業」主題
 *
 * ▍適合什麼場合
 *   專題提案、期末報告、對外簡報、跟主管要預算。語氣正式、數據導向、結論先行：
 *   第 2 頁就把結論與請求講完，後面每一頁都是佐證，最後一頁再把請求講一次。
 *
 * ▍怎麼建立你自己的一份
 *   在專案根目錄跑 pnpm new-deck（說明：pnpm new-deck --help），例如
 *     pnpm new-deck --from pro --name 期末提案 --route final-proposal --title "期末提案：系辦小幫手"
 *   它會把這個資料夾複製到 src/decks/<名稱>/、修好 import 路徑、改元件名稱、加路由和首頁卡片。
 *   不要手動複製：這裡的 import 寫的是 ../../../（三層），複製到 src/decks/ 底下要改成 ../../，
 *   漏改一個就整頁打不開。
 *
 * ▍字在哪裡改（建議順序）
 *   1. 下面的 slideTitle 與 slideSubtitle：每一頁的頁首都會顯示。
 *   2. proposal-data.ts：除了下面第 3 點，畫面上的每一個字都在那裡，照頁分段：
 *      公司名稱 ORG、封面 COVER（右邊的 meta 就是署名：提案人、對象、日期）、門檻 THRESHOLD、
 *      結論卡 SUMMARY、痛點 PAINS、問題數字 STATS_TEXT 與 REPEAT_*、系統元件 FLOW_NODES、
 *      架構圖 ARCH_TEXT、範例問題 FLOW_CASES 與 FLOW_TEXT、時程 MILESTONES 與 TIMELINE_TEXT、
 *      預算 BUDGET 與 BUDGET_TEXT、風險 RISKS 與 RISK_TEXT、決策 DECISION。
 *      連按鈕、欄名、單位、SVG 圖解裡的字都在那裡；也寫了每一頁的容量（最多幾項、每項幾個字）。
 *   3. 這個檔案：每一頁的頁名 title 與導言 description、第 4 頁 KPI 表、第 5 頁右邊的程式碼。
 *      導言只寫這一頁的結論；「點一下、切換看看」這類操作提示寫在每一頁上方的註解。
 *   4. demos.tsx、diagrams.tsx、glyphs.tsx、look.ts 是「怎麼畫」，換題材不用動。
 *
 * ▍寫 markdown 的地方要注意
 *   第 5 頁換成 language: 'markdown' 的程式碼時（例如貼一段 README），* 與 ** 會被當成強調，
 *   檔名、路徑、指令（例如 `src/**`、`pnpm test`）一律包反引號，才不會整段被當成粗體。
 *   一般文字欄位（title、description、表格）不解析 markdown，**粗體** 會原樣顯示星號，不要用。
 *
 * ▍哪幾頁可以刪（整段刪掉，再把 import 裡用不到的名字一起拿掉，不然 build 會失敗）
 *   - 第 5 頁（架構）與第 6 頁（回答流程）講的是同一件事的兩個角度，時間不夠留一頁就好。
 *     刪第 5 頁：拿掉 import 裡的 ArchitectureDiagram。
 *     刪第 6 頁：拿掉 import 裡的 AnswerFlowDemo。
 *     兩頁都刪：再把 import 裡的 THRESHOLD 一起拿掉（只有這兩頁的導言與程式碼用到它）。
 *   - 第 8 頁（預算）：學生專題沒有預算時刪，拿掉 import 裡的 BudgetTableDemo、BudgetDiagram。
 *     第 2 頁的導言（用到 BUDGET_TOTAL）、「投入」卡與第 10 頁的決策也提到預算，要一起改字；
 *     改完第 2 頁導言不再用 BUDGET_TOTAL 的話，import 裡的它也要拿掉。
 *   - 第 9 頁（風險）在內部報告可以省；對外提案建議保留。刪掉時拿掉 import 裡的 RiskDemo。
 *   - 第 3 頁左右兩欄可以只留一欄：把 split 改成 { kind: 'demo', render: ProblemStatsDemo, bare: true }，
 *     拿掉 PainPointsDemo（或反過來）。
 *   proposal-data.ts 的常數、demos.tsx 與 diagrams.tsx 裡沒用到的元件都留著，不會報錯（沒用到的 export 不算錯）。
 *   資料常數只有在 demos.tsx、diagrams.tsx 裡用到它的元件也一起刪掉之後才能刪：
 *   單獨刪，那兩個檔會找不到它，整份簡報打不開。
 *   想連程式一起清（選做）：先刪掉那個元件，跑 tsc，把它列出的「declared but never read」
 *   「declared but never used」的名字（只有它用到的小零件、常數、import 裡的名字）一個一個拿掉，重複到沒有錯誤；
 *   資料檔的常數最後再刪，只刪在整個資料夾搜尋只剩自己定義那一處的名字，刪完再跑一次 tsc 照樣處理。
 *   刪完跑一次 npx tsc -p tsconfig.app.json --noEmit，沒有錯誤才算刪乾淨。
 *   第 2 頁「看依據」按鈕寫的是頁的 id（proposal-data.ts 的 target），刪頁、調頁序不用改；
 *   目標頁被刪掉，那顆按鈕會自己藏起來。改了某一頁的 id，target 要跟著改。
 *
 * ▍要換主題
 *   改下面 slideTheme 那一行，可選 'evolve' 'pro' 'casual' 'dev' 'paper'（說明在 src/themes/index.ts）。
 *   （pnpm new-deck 加 --theme 會幫你改那一行。）
 *   只想臨時看看別套，網址加 ?theme=dev 就好，不用改程式碼。
 *
 * ▍上台前
 *   教室投影機如果是 4:3（例如 1024×768），整頁會依寬度縮到約一半。
 *   上台前把瀏覽器縮成那個大小看一次，字太小的頁就拆成兩頁。
 *
 * ⚠ 公司名稱與所有數字都是虛構的示意資料。
 */
import type { Step } from '../../../types/slide';
import type { ThemeId } from '../../../themes';
import {
  AnswerFlowDemo,
  BudgetTableDemo,
  DecisionDemo,
  PainPointsDemo,
  ProCoverDemo,
  ProblemStatsDemo,
  RiskDemo,
  SummaryDemo,
  TimelineDemo,
} from './demos';
import { ArchitectureDiagram, BudgetDiagram } from './diagrams';
import { BUDGET_TOTAL, MILESTONES, THRESHOLD, WEEKS } from './proposal-data';

/** 簡報名稱：首頁卡片與每一頁的頁首都會顯示 */
export const slideTitle = '專題提案：AI 客服知識庫';
/**
 * 組別或場合，寫一行就好。頁首會顯示：簡報名稱 · 這一行（例如「專題提案：AI 客服知識庫 · 第三組」）。
 * pnpm new-deck 建立時會清空，空字串就只顯示簡報名稱。
 */
export const slideSubtitle = '第三組';

/** 這份簡報的主題（src/themes/index.ts）。網址加 ?theme= 可以臨時換別套預覽 */
export const slideTheme: ThemeId = 'pro';

export const steps: Step[] = [
  /*
   * 1 ── 封面：題目、一句話、右邊的署名（提案人、對象、日期、請求），字在 proposal-data.ts 的 COVER。
   *      頁名 title 會顯示在頁首，寫給台下看的字（不要寫「封面」）。
   */
  {
    id: 'cover',
    title: '提案',
    body: { kind: 'demo', render: ProCoverDemo, bare: true },
  },

  /* 2 ── 結論先講：三張卡 + 請求。操作：按「看依據」跳到佐證的那一頁 */
  {
    id: 'summary',
    title: '結論先講',
    description: `讓 AI 先接住重複問題：${WEEKS} 週上線，第一階段 ${BUDGET_TOTAL} 萬。`,
    body: { kind: 'demo', render: SummaryDemo, bare: true },
  },

  /* 3 ── 問題背景：左邊痛點（proposal-data.ts 的 PAINS），右邊數字。操作：點長條看那一類最常被問的題目 */
  {
    id: 'problem',
    title: '問題背景',
    description: '客服每天在回答同樣的問題，而且答案其實都寫好了。',
    body: {
      kind: 'split',
      ratio: '1:1',
      left: { kind: 'demo', render: PainPointsDemo, bare: true },
      right: { kind: 'demo', render: ProblemStatsDemo, bare: true },
    },
  },

  /* 4 ── 目標與 KPI */
  {
    id: 'kpi',
    title: '目標與 KPI',
    description: '上線三個月後，用這五個數字驗收。',
    body: {
      kind: 'table',
      columns: ['指標', '現在', '上線三個月後', '怎麼量'],
      rows: [
        [
          'AI 自動解決率',
          '尚未導入',
          { text: '55%', accent: 'teal' },
          '對話結束前沒有轉真人的比例',
        ],
        [
          '平均首次回覆時間',
          '4.2 小時',
          { text: '1 分鐘內', accent: 'teal' },
          '客服系統記錄的回覆時間',
        ],
        [
          '回覆正確率',
          '尚未統計',
          { text: '95% 以上', accent: 'teal' },
          '每週抽樣 200 則，由資深客服判定',
        ],
        [
          '真人客服處理量',
          '12,400 則／月',
          { text: '6,000 則以下', accent: 'teal' },
          '轉給真人的對話數',
        ],
        [
          '客人滿意度',
          '4.1 / 5',
          { text: '4.4 / 5', accent: 'teal' },
          '對話結束後的一題問卷',
        ],
      ],
      note: '數字皆為示意。每個指標都寫清楚「怎麼量」，驗收時才不會各說各話。',
    },
  },

  /* 5 ── 解決方案架構：左邊圖解，右邊對應的程式碼 */
  {
    id: 'architecture',
    title: '解決方案架構',
    description: `六個元件串成一條路；AI 的信心低於 ${THRESHOLD}，就交給真人。`,
    body: {
      kind: 'split',
      ratio: '3:2',
      left: { kind: 'diagram', render: ArchitectureDiagram },
      right: {
        kind: 'code',
        blocks: [
          {
            language: 'typescript',
            filename: 'answer.ts（示意）',
            code: `// 一個問題怎麼被回答（簡化版）
const THRESHOLD = ${THRESHOLD};

export async function answer(question: string) {
  const docs = await searchDocs(question, 3);
  const draft = await askAI(question, docs);

  // 沒把握：交給真人，AI 草稿留給他參考
  if (draft.confidence < THRESHOLD) {
    return handOff(question, draft);
  }

  return { reply: draft.text, sources: docs };
}`,
            highlightLines: [8, 9, 10, 11],
          },
        ],
      },
    },
  },

  /* 6 ── 系統怎麼回答一個問題（分步播放）。操作：上方切換「退貨期限／重複扣款」，看兩種結局 */
  {
    id: 'flow',
    title: '回答一個問題',
    description: `信心高於 ${THRESHOLD} 直接回答，低於就連同草稿轉給真人。`,
    body: { kind: 'demo', render: AnswerFlowDemo, bare: true },
  },

  /* 7 ── 時程。操作：點一個里程碑，下方顯示它的交付物與驗收標準 */
  {
    id: 'timeline',
    title: '時程',
    description: `${WEEKS} 週、${MILESTONES.length} 個里程碑，5 月 7 日交接給營運。`,
    body: { kind: 'demo', render: TimelineDemo, bare: true },
  },

  /* 8 ── 預算與資源：左邊明細表，右邊圓環圖（數字都來自 proposal-data.ts 的 BUDGET） */
  {
    id: 'budget',
    title: '預算與資源',
    description: `第一階段總計新台幣 ${BUDGET_TOTAL} 萬元，人力約佔六成。`,
    body: {
      kind: 'split',
      ratio: '3:2',
      left: { kind: 'demo', render: BudgetTableDemo, bare: true },
      right: { kind: 'diagram', render: BudgetDiagram },
    },
  },

  /* 9 ── 風險與對策。操作：切到「執行對策後」，每一項風險的等級會重新蓋一次章 */
  {
    id: 'risk',
    title: '風險與對策',
    description: '執行對策後，五項風險沒有一項是高風險。',
    body: { kind: 'demo', render: RiskDemo, bare: true },
  },

  /* 10 ── 請求決策：字在 proposal-data.ts 的 DECISION */
  {
    id: 'decision',
    title: '請求決策',
    body: { kind: 'demo', render: DecisionDemo, bare: true },
  },
];
