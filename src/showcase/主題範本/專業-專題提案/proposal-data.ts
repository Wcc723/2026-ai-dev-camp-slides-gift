import type { StatusKind, Tone } from '../../../components/demo-kit';

/**
 * 互動頁（demos.tsx）與圖解（diagrams.tsx）上的數字與文字，全部集中在這裡。
 *
 * 字放在哪裡：
 *   - slides.ts：每一頁的頁名 title、導言 description，第 4 頁 KPI 表、第 5 頁右邊的程式碼。
 *   - 這個檔案：其他畫面上看得到的每一個字，包括按鈕、欄名、單位、圖例、SVG 圖解裡的字，
 *     還有螢幕閱讀器念的名稱（aria-label）。照頁分段，每一段標了「第 N 頁〈頁名〉用到」。
 *   - demos.tsx、diagrams.tsx、glyphs.tsx、look.ts：只管怎麼畫，裡面沒有任何畫面上的字。
 *
 * 換成你自己的專題：把這個檔案從頭到尾改一遍（公司、數字、時程、風險，還有每頁的固定字），
 * 畫面上就不會殘留範本的「客服」「客人」「春節」。
 * 每一段的「容量」是實際塞滿、跑過稽核量出來的上限：超過會溢出或擠成一團，要拆頁或刪字。
 *
 * 有些字是用函式寫的，例如 (page: number) => `看依據：第 ${page} 頁`：
 * 反引號裡 ${…} 以外的字都可以改，${…} 是程式算好的數字，保留它。
 *
 * ⚠ 公司名稱與所有數字都是虛構的示意資料。
 */

/** 公司名稱：只出現在封面與幾句說明裡 */
export const ORG = '木木選物';

/** AI 自評信心低於這個值，就轉給真人客服（第 5、6 頁共用） */
export const THRESHOLD = 0.75;

/* ── 第 1 頁〈提案〉用到（demos.tsx 的 ProCoverDemo）──────────────── */

/**
 * 封面。右邊的 meta 就是署名：提案人、對象、日期、請求，一列一項。
 * 容量：meta 3 到 5 列，label 4 個字、value 16 個字以內（一行）；
 * heading 6 個字以內（112px 一行寫完）；lead 2 行以內（約 40 個字）；kicker 12 個字以內。
 */
export const COVER = {
  kicker: '期末專題提案　第三組',
  heading: 'AI 客服知識庫',
  lead: `讓 AI 先回答${ORG}的重複客服問題，沒把握的交給真人。`,
  /** 右側的提案資訊，一列一項 */
  meta: [
    { label: '提案人', value: '王小明、陳小華、林小安' },
    { label: '提案對象', value: `${ORG} 營運主管` },
    { label: '報告日期', value: '2027 年 1 月 12 日' },
    { label: '本次請求', value: '核准第一階段預算，1 月 18 日開工' },
  ],
  note: '公司名稱與所有數字皆為示意',
};

/* ── 第 2 頁〈結論先講〉用到（demos.tsx 的 SummaryDemo）─────────────── */

/**
 * 三張結論卡。容量：固定 3 張（三欄）；figure 5 個字以內（108px 大字，「16 週」「78 萬」這種長度）；
 * claim 2 行以內（約 30 個字）；note 24 個字以內（超過 20 個字會變兩行，還放得下）；
 * facts 固定 3 列，label 9 個字、value 6 個字以內。
 */
export interface SummaryCard {
  /** 卡片左上角的分類：問題／方案／投入 */
  tag: string;
  /** 大字：一個數字 */
  figure: string;
  /** 一句話結論 */
  claim: string;
  /** 補一句依據 */
  note: string;
  /** 三個關鍵數字（卡片下半部的小表） */
  facts: { label: string; value: string }[];
  /**
   * 「看依據」跳到哪一頁：寫 slides.ts 裡那一頁的 id（例如 'timeline'），不是頁碼。
   * 按鈕上的「第 N 頁」是照目前的頁序算的，刪頁、調頁序都不用回來改；
   * 那一頁被刪掉，按鈕會自己藏起來。
   */
  target: string;
  tone: Tone;
}

export const SUMMARY: SummaryCard[] = [
  {
    tag: '問題',
    figure: '68%',
    claim: '客服提問是重複的，答案早就寫在文件裡。',
    note: '每月 12,400 則提問中，約 8,400 則是重複問題。',
    facts: [
      { label: '退換貨', value: '26%' },
      { label: '物流進度', value: '22%' },
      { label: '付款與發票', value: '20%' },
    ],
    target: 'problem',
    tone: 'coral',
  },
  {
    tag: '方案',
    figure: '16 週',
    claim: '讓 AI 先回答，沒把握的交給真人。',
    note: '四個里程碑，每一個都有驗收標準。',
    facts: [
      { label: '第 8 週', value: '內部試營運' },
      { label: '第 12 週', value: '正式上線' },
      { label: '第 16 週', value: '營運交接' },
    ],
    target: 'timeline',
    tone: 'acid',
  },
  {
    tag: '投入',
    figure: '78 萬',
    claim: '第一階段預算，上線三個月後驗收。',
    note: '人力約佔六成，AI 用量按月檢視。',
    facts: [
      { label: '人力', value: '48 萬' },
      { label: 'AI 用量與雲端', value: '16.8 萬' },
      { label: '客服參與、預備金', value: '13.2 萬' },
    ],
    target: 'budget',
    tone: 'teal',
  },
];

/** 結論頁最下面的請求列（一行，約 32 個字以內），按鈕跳到 target 那一頁（寫頁的 id） */
export const ASK: { text: string; target: string } = {
  text: '今天請您決定：核准第一階段預算，並指派兩位資深客服參與。',
  target: 'decision',
};

/** 這一頁固定的字：卡片下的跳頁按鈕、請求列的標籤與按鈕 */
export const SUMMARY_TEXT = {
  /** 結論卡最下面的按鈕；page 是目標頁現在的頁碼 */
  evidence: (page: number) => `看依據：第 ${page} 頁`,
  /** 請求列左邊的標籤、右邊的按鈕 */
  askTag: '請求',
  askButton: '看決策頁',
};

/* ── 第 3 頁〈問題背景〉用到（左欄 PainPointsDemo、右欄 ProblemStatsDemo）── */

/** 左欄的標題 */
export const PAINS_TITLE = '四個痛點';

/**
 * 左欄的四個痛點。note 寫「狀況」，不要放數字：
 * 數字都在右欄（68%、4.2 小時、31%），同一頁同一個數字只出現一次。
 * 容量：3 到 5 個；text 14 個字以內（一行），note 20 個字以內（一行）。
 */
export const PAINS: { text: string; note: string }[] = [
  { text: '同樣的問題，每天回答上百次', note: '退換貨、物流、付款，同樣的答案每天重打' },
  { text: '下班後的提問，隔天才有人回', note: '晚上與假日沒人值班，客人只能等' },
  { text: '答案散在三個地方', note: 'FAQ 網頁、內部政策文件、資深同事的記憶' },
  { text: '新人要三個月才能獨立回覆', note: '資深客服常被同事的內部提問打斷' },
];

export const MONTHLY_TOTAL = '12,400';
/** 重複問題佔全部提問的百分比 */
export const REPEAT_SHARE = 68;
export const REPEAT_COUNT = '8,400';

/** 右欄固定的字（數字從上面三個常數帶進來） */
export const STATS_TEXT = {
  title: '數字怎麼說',
  /** 面板左上角的小標，與右上角的標籤 */
  total: `每月客服提問 ${MONTHLY_TOTAL} 則`,
  sample: '示意數據',
  /** 大數字右邊的兩行 */
  shareLabel: '是重複問題',
  shareNote: `約 ${REPEAT_COUNT} 則，答案都寫在現有文件裡`,
  /** 長條的組名（螢幕閱讀器念的）、最後一段灰色的名稱、長條下面的提示 */
  barsName: '重複問題的類別',
  other: '其他',
  hint: '點一個類別，看最常被問的是哪幾題',
  /** 下方清單的標題與每一題右邊的次數 */
  topTitle: (name: string) => `「${name}」最常被問的三題`,
  topCount: (count: string) => `每月 ${count} 次`,
};

/**
 * 長條上的類別。容量：2 到 4 類（share 加起來等於 REPEAT_SHARE，最小的一段要 15% 以上，「名稱 15%」才放得下）；
 * name 5 個字以內；top 固定 3 題，每題 16 個字以內。
 */
export interface RepeatCategory {
  id: string;
  name: string;
  /** 佔全部提問的百分比，加起來等於 REPEAT_SHARE */
  share: number;
  tone: Tone;
  /** 這一類最常被問的三題 */
  top: { q: string; count: string }[];
}

export const REPEAT_CATEGORIES: RepeatCategory[] = [
  {
    id: 'return',
    name: '退換貨',
    share: 26,
    tone: 'acid',
    top: [
      { q: '退貨要在幾天內申請？', count: '1,120' },
      { q: '退貨運費要自己付嗎？', count: '860' },
      { q: '拆封過還可以退嗎？', count: '610' },
    ],
  },
  {
    id: 'shipping',
    name: '物流進度',
    share: 22,
    tone: 'teal',
    top: [
      { q: '我的包裹現在到哪裡了？', count: '1,340' },
      { q: '可以改寄到超商嗎？', count: '520' },
      { q: '下單後多久會出貨？', count: '480' },
    ],
  },
  {
    id: 'payment',
    name: '付款與發票',
    share: 20,
    tone: 'violet',
    top: [
      { q: '電子發票要去哪裡看？', count: '980' },
      { q: '信用卡付款失敗怎麼辦？', count: '640' },
      { q: '可以改開公司統編嗎？', count: '430' },
    ],
  },
];

/** 最下面的兩張小卡。容量：固定 2 張；figure 6 個字以內（含空格），label 9 個字以內（figure 長時會換成兩行） */
export const SIDE_STATS: { figure: string; label: string; tone: Tone }[] = [
  { figure: '4.2 小時', label: '平均首次回覆', tone: 'coral' },
  { figure: '31%', label: '晚上六點後才進來', tone: 'amber' },
];

/* ── 第 5、6 頁〈解決方案架構〉〈回答一個問題〉共用：系統的六個元件 ─────────── */

export type NodeKind = 'user' | 'front' | 'api' | 'search' | 'ai' | 'human';

export interface FlowNode {
  kind: NodeKind;
  /** 元件名稱：第 5 頁圖解的方塊、第 6 頁的節點卡（5 個字以內） */
  name: string;
  /** 技術選型或管道（8 個字以內） */
  sub: string;
  /** 第 6 頁上方階段列的短名稱（3 個字以內） */
  phase: string;
  tone: Tone;
}

/**
 * 容量：固定 6 個，順序就是問題走過的路（圖解的蛇形位置與第 6 頁的節點都照 6 個算好了）。
 * 改名字、改 sub、改 phase 都可以；要少一個元件，第 5、6 頁的版面都要重排。
 */
export const FLOW_NODES: FlowNode[] = [
  { kind: 'user', name: '使用者', sub: 'LINE・官網', phase: '提問', tone: 'coral' },
  { kind: 'front', name: '客服前台', sub: '聊天視窗', phase: '前台', tone: 'blue' },
  { kind: 'api', name: 'API 服務', sub: 'Node.js', phase: 'API', tone: 'violet' },
  { kind: 'search', name: '知識庫檢索', sub: '向量資料庫', phase: '檢索', tone: 'teal' },
  { kind: 'ai', name: 'AI 回覆', sub: 'Claude API', phase: '生成', tone: 'acid' },
  { kind: 'human', name: '人工覆核', sub: '客服後台', phase: '覆核', tone: 'amber' },
];

/**
 * 第 5 頁〈解決方案架構〉用到（diagrams.tsx 的 ArchitectureDiagram）：箭頭旁的字、知識來源方塊、圖例。
 * 容量（再長就會壓到旁邊的方塊）：ask、forward、docs、handoff 這四段箭頭很短，3 個字以內；
 * query 6 個字以內；reply、humanReply、sync 8 個字以內；source 9 個字、sourceNote 12 個字以內；
 * 圖例 legendForward 6 個字、legendReply 7 個字、legendHandoff 12 個字以內。
 */
export const ARCH_TEXT = {
  /** 整張圖的文字說明：螢幕閱讀器念的，畫面上不顯示 */
  title: `解決方案架構：使用者、客服前台、API 服務、知識庫檢索、AI 回覆、人工覆核，信心低於 ${THRESHOLD} 時轉給真人`,
  /** 去程：上排兩段、右邊往下、下排兩段 */
  ask: '提問',
  forward: '轉送',
  query: '查詢',
  docs: '前 3 篇',
  handoff: '沒把握',
  /** 回程（虛線）：AI 直接回覆、真人回覆 */
  reply: '有把握：直接回覆',
  humanReply: '真人回覆',
  /** 右下角的知識來源方塊，與它往上的箭頭 */
  sync: '每晚同步',
  source: '知識來源',
  sourceNote: 'FAQ・政策文件・歷史工單',
  /** 最下面的圖例：實線、虛線、轉人工 */
  legendForward: '問題往下送',
  legendReply: '回覆送回客人',
  legendHandoff: `信心低於 ${THRESHOLD} 轉真人`,
};

/**
 * 六個元件的小圖示（24×24 的 SVG 線條），第 5 頁圖解與第 6 頁動畫共用。
 * 只有幾條線，不用任何圖片。
 */
export const GLYPHS: Record<
  NodeKind,
  { paths: string[]; circles?: (readonly [number, number, number])[] }
> = {
  user: { paths: ['M4 21c0-4.4 3.6-7.2 8-7.2s8 2.8 8 7.2'], circles: [[12, 8, 4.2]] },
  front: { paths: ['M3.5 5h17v11h-10l-5 4v-4h-2z', 'M8 10.5h8'] },
  api: { paths: ['M8.5 6 3 12l5.5 6', 'M15.5 6 21 12l-5.5 6', 'M13.5 4.5l-3 15'] },
  search: { paths: ['M15.6 15.6 21 21'], circles: [[10.5, 10.5, 6.6]] },
  ai: { paths: ['M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z', 'M19 17v4', 'M17 19h4'] },
  human: { paths: ['M4.5 14v-2a7.5 7.5 0 0 1 15 0v2', 'M4.5 13.5h3v6h-3z', 'M16.5 13.5h3v6h-3z'] },
};

/* ── 第 6 頁〈回答一個問題〉用到（demos.tsx 的 AnswerFlowDemo）───────────── */

/** 這一頁固定的字：每一步下方卡片裡的標籤、信心條、最後的結論 */
export const FLOW_TEXT = {
  /** 左上切換鈕的組名、整個畫布的說明（螢幕閱讀器念的） */
  caseName: '範例問題',
  sceneName: (question: string) => `系統回答「${question}」的六個步驟`,
  /** 第 1 步：問題下方的琥珀色提醒條，粗體的前半句（後半句是 FLOW_CASES 的 waiting） */
  offDuty: '現在沒有人值班',
  /** 第 2 步：三張資料卡上面的一句話 */
  contextLead: '除了問題原文，再附上三筆資料：',
  /** 第 3 步：三列的標籤；遮蔽前後的示意字串；類別右邊的分數 */
  maskLabel: '遮蔽個資',
  maskBefore: '0912-345-678',
  maskAfter: '0912-***-***',
  categoryLabel: '判斷類別',
  categoryScore: (score: string) => `把握度 ${score}`,
  flagLabel: '敏感標記',
  /** 第 4 步：文件清單的兩個欄名 */
  docsLabel: '找到的文件',
  docsScore: '相關度（0 到 1）',
  /** 第 5 步：AI 回覆下面那一行 */
  cites: '來源',
  /** 第 5、6 步：信心條 */
  meterLabel: 'AI 自評信心',
  meterVerdict: (pass: boolean) => `${pass ? '高於' : '低於'}門檻 ${THRESHOLD}`,
  meterTick: `門檻 ${THRESHOLD}`,
  /** 第 6 步：最後的結論（20 個字以內） */
  pass: '直接回覆客人',
  handoff: '轉給真人客服',
};

/** 容量：固定 2 個範例問題（CaseId、CASE_OPTIONS、FLOW_CASES 三處一致；切換鈕的字 4 個字以內） */
export type CaseId = 'easy' | 'hard';

export const CASE_OPTIONS = [
  { id: 'easy', label: '退貨期限' },
  { id: 'hard', label: '重複扣款' },
] as const;

/**
 * 一個範例問題走過六步的資料。容量：question 2 行以內（約 40 個字）；waiting 22 個字以內；
 * context 固定 3 張（value 6 個字以內）；docs 固定 3 篇（title 8 個字、section 8 個字以內）；
 * reply 2 行以內（約 50 個字）；cites 1 到 3 個；captions 固定 6 句，每句 24 個字以內（字幕列只有一行）。
 */
export interface FlowCase {
  question: string;
  channel: string;
  /** 第 1 步的補充：這時候真人在不在 */
  waiting: string;
  /** 前台附上的資料 */
  context: { label: string; value: string; note: string }[];
  /** API：類別與敏感標記 */
  category: { name: string; score: string; tone: Tone };
  flag: { tag: string; tone: Tone; text: string };
  /** 檢索到的三篇文件 */
  docs: { title: string; section: string; score: number }[];
  reply: string;
  /** 回覆裡標了哪幾篇來源 */
  cites: string[];
  confidence: number;
  /** 最後一步之後做什麼 */
  next: string;
  /** 每一步的字幕（一行） */
  captions: string[];
}

export const FLOW_CASES: Record<CaseId, FlowCase> = {
  easy: {
    question: '請問退貨要在幾天內申請？運費要自己付嗎？',
    channel: 'LINE 官方帳號・晚上 9:14',
    waiting: '真人客服明天早上 9 點才上線，客人要等將近 12 小時',
    context: [
      { label: '會員等級', value: '金卡會員', note: '加入 3 年' },
      { label: '最近訂單', value: 'A10392', note: '已到貨 3 天' },
      { label: '問題管道', value: 'LINE', note: '下班時間' },
    ],
    category: { name: '退換貨', score: '0.93', tone: 'acid' },
    flag: { tag: '一般問題', tone: 'teal', text: '可以由 AI 直接回覆' },
    docs: [
      { title: '退換貨政策', section: '第 2 條：申請期限', score: 0.92 },
      { title: '運費負擔規則', section: '退貨運費', score: 0.87 },
      { title: '門市退貨流程', section: '適用範圍', score: 0.61 },
    ],
    reply:
      '您好！商品到貨後 7 天內都可以申請退貨。商品有瑕疵時運費由我們負擔，其他情況運費 80 元。',
    cites: ['退換貨政策', '運費負擔規則'],
    confidence: 0.86,
    next: '回覆附上來源連結；每週抽樣 10% 由資深客服檢查。',
    captions: [
      '客人在晚上 9 點問了一個常見問題。',
      '前台把問題連同會員與訂單資訊一起送出。',
      'API 先遮掉個資，再判斷這是哪一類問題。',
      '知識庫找到兩篇高度相關的文件。',
      'AI 只根據這些文件回答，並標出來源。',
      `信心 0.86 高於門檻 ${THRESHOLD}：30 秒內回覆客人。`,
    ],
  },
  hard: {
    question: '我同一筆訂單被扣了兩次款，可以退一筆嗎？',
    channel: 'LINE 官方帳號・晚上 10:02',
    waiting: '真人客服明天早上 9 點才上線，客人很著急',
    context: [
      { label: '會員等級', value: '一般會員', note: '加入 8 個月' },
      { label: '最近訂單', value: 'A10877', note: '付款紀錄 2 筆' },
      { label: '問題管道', value: 'LINE', note: '下班時間' },
    ],
    category: { name: '付款與發票', score: '0.88', tone: 'violet' },
    flag: { tag: '涉及金流', tone: 'danger', text: '標成敏感問題，回覆前要有人看過' },
    docs: [
      { title: '付款失敗處理', section: '常見原因', score: 0.58 },
      { title: '退款作業時間', section: '信用卡退款', score: 0.55 },
      { title: '信用卡分期說明', section: '手續費', score: 0.31 },
    ],
    reply:
      '您好，重複扣款通常會在 3 到 5 個工作天內由銀行自動退回。我們會再幫您確認這筆訂單的付款紀錄。',
    cites: ['退款作業時間'],
    confidence: 0.48,
    next: '真人看得到 AI 草稿與三篇文件，不用從頭查起。',
    captions: [
      '客人問了一個牽涉到金流的問題。',
      '前台把問題連同會員與訂單資訊一起送出。',
      'API 遮掉個資，並把金流問題標成敏感。',
      '最相關的文件只有 0.58 分，資料不夠。',
      'AI 寫得出草稿，但信心只有 0.48。',
      `低於門檻 ${THRESHOLD}：轉給真人，AI 草稿當參考。`,
    ],
  },
};

/** 第 6 頁自動播放時，每一步停幾毫秒 */
export const FLOW_HOLD = [2000, 2200, 2200, 2600, 2800, 2800];

/* ── 第 7 頁〈時程〉用到（demos.tsx 的 TimelineDemo）──────────────────── */

/** 總週數：從 2027 年 1 月 18 日（週一）開工。容量：8 到 20 週（再多週次標頭會擠在一起） */
export const WEEKS = 16;

/** 月份標頭：每個月佔幾週（加起來等於 WEEKS） */
export const MONTHS: { label: string; weeks: number }[] = [
  { label: '1 月', weeks: 2 },
  { label: '2 月', weeks: 4 },
  { label: '3 月', weeks: 5 },
  { label: '4 月', weeks: 4 },
  { label: '5 月', weeks: 1 },
];

/** 不排工作的週次（春節連假），甘特圖會畫成灰底。沒有假期就寫 0 */
export const HOLIDAY_WEEK = 4;
/** 灰底那一週在表頭的標籤（2 個字以內，欄很窄） */
export const HOLIDAY_LABEL = '春節';

/** 這一頁固定的字：表頭、週次、下方詳情的標籤 */
export const TIMELINE_TEXT = {
  /** 整張甘特圖的名稱（螢幕閱讀器念的） */
  name: `${WEEKS} 週時程`,
  /** 左上角的欄名 */
  milestoneHead: '里程碑',
  /** 每一週的表頭 */
  week: (n: number) => `W${n}`,
  /** 下方詳情：里程碑代號旁邊的週次 */
  span: (start: number, end: number) => `第 ${start} 至 ${end} 週`,
  deliverables: '交付物',
  acceptance: '驗收標準',
};

/**
 * 容量：3 到 5 個里程碑（5 個時下方詳情會變矮）；name 7 個字以內；owner 10 個字以內；
 * dates 要放進長條裡，長條越短字要越少（3 週的長條約放 9 個半形字）；
 * deliverables 固定 3 項，每項 14 個字以內；acceptance 22 個字以內（一行）。
 */
export interface Milestone {
  id: string;
  code: string;
  name: string;
  /** 第幾週開始、第幾週結束（1 起算，含頭尾） */
  start: number;
  end: number;
  dates: string;
  owner: string;
  tone: Tone;
  deliverables: string[];
  acceptance: string;
}

export const MILESTONES: Milestone[] = [
  {
    id: 'm1',
    code: 'M1',
    name: '需求與資料盤點',
    start: 1,
    end: 3,
    dates: '1/18 至 2/5',
    owner: '產品經理、客服主管',
    tone: 'blue',
    deliverables: [
      '前 50 大重複問題清單',
      '知識來源盤點表：FAQ、政策、工單',
      '個資遮蔽與權限規範',
    ],
    acceptance: '客服主管簽核問題清單與遮蔽規範',
  },
  {
    id: 'm2',
    code: 'M2',
    name: '知識庫與檢索',
    start: 3,
    end: 8,
    dates: '2/1 至 3/12',
    owner: '後端工程師 2 位',
    tone: 'acid',
    deliverables: [
      '整理好的 320 篇知識文件',
      '檢索 API 與文件管理後台',
      '100 題測試集與評分腳本',
    ],
    acceptance: '測試集的前 3 篇命中率達 90%',
  },
  {
    id: 'm3',
    code: 'M3',
    name: '內部試營運',
    start: 8,
    end: 12,
    dates: '3/8 至 4/9',
    owner: '客服團隊 6 位',
    tone: 'violet',
    deliverables: [
      '客服用 AI 草稿回覆真實提問',
      '每週錯誤分析報告',
      '調整後的信心門檻',
    ],
    acceptance: 'AI 草稿被客服直接採用的比例達 70%',
  },
  {
    id: 'm4',
    code: 'M4',
    name: '正式上線',
    start: 12,
    end: 16,
    dates: '4/5 至 5/7',
    owner: '全體、營運主管',
    tone: 'teal',
    deliverables: [
      'LINE 與官網同步上線',
      '轉真人流程與值班表',
      '營運交接手冊',
    ],
    acceptance: '上線第一個月，自動解決率達 40%',
  },
];

/* ── 第 8 頁〈預算與資源〉用到（左欄 BudgetTableDemo、右欄 diagrams.tsx 的 BudgetDiagram）── */

/** 這一頁固定的字：表格的欄名與合計列、圓環中間的三行 */
export const BUDGET_TEXT = {
  columns: ['項目', '內容', '金額（萬元）'] as const,
  totalLabel: '合計',
  totalNote: '第一階段',
  /** 圓環中間：上一行、金額後面的單位、下一行 */
  ringTop: '新台幣',
  ringUnit: '萬',
  ringBottom: '第一階段合計',
  /** 圓環圖的文字說明開頭（螢幕閱讀器念的，後面自動接各項的百分比） */
  ringTitle: '第一階段預算組成：',
};

export interface BudgetItem {
  name: string;
  detail: string;
  /** 金額，單位：萬元 */
  amount: number;
  /** 圓環圖上的顏色 */
  tone: Tone;
}

/**
 * 第一階段預算。表格（demos.tsx 的 BudgetTableDemo）與圓環圖（diagrams.tsx）都讀這一份。
 * 容量：3 到 6 項；name 8 個字以內，detail 14 個字以內；最小的一項要佔 5% 以上，圓環上才看得到。
 */
export const BUDGET: BudgetItem[] = [
  { name: '人力', detail: '工程師 2 位，兼任 4 個月', amount: 48, tone: 'acid' },
  { name: 'AI 模型用量', detail: '每月約 9,000 次回覆，含測試', amount: 9.6, tone: 'violet' },
  { name: '雲端與向量資料庫', detail: '主機、儲存、備份', amount: 7.2, tone: 'teal' },
  { name: '客服參與', detail: '資深客服 2 位，每週 4 小時', amount: 8, tone: 'amber' },
  { name: '預備金', detail: '需求變更與意外', amount: 5.2, tone: 'coral' },
];

/** 合計（萬元），四捨五入到小數一位，避免 9.6 + 7.2 這類浮點誤差 */
export const BUDGET_TOTAL =
  Math.round(BUDGET.reduce((sum, item) => sum + item.amount, 0) * 10) / 10;

/** 金額一律寫到小數一位（48.0、9.6），表格靠右對齊時小數點才會對齊 */
export function formatAmount(amount: number) {
  return amount.toFixed(1);
}

/** 預算表下方的一句話 */
export const BUDGET_NOTE = '金額皆為示意。AI 用量上線後按月檢視，超過上限會自動告警。';

/** 佔合計的百分比（整數） */
export function budgetShare(amount: number) {
  return Math.round((amount / BUDGET_TOTAL) * 100);
}

/* ── 第 9 頁〈風險與對策〉用到（demos.tsx 的 RiskDemo）──────────────────── */

/** 這一頁固定的字：切換鈕的組名、右上角的統計、表頭 */
export const RISK_TEXT = {
  /** 切換鈕的組名（螢幕閱讀器念的） */
  viewsName: '風險等級的時間點',
  /** 右上角的統計：「高風險 2 項」 */
  count: (word: string, n: number) => `${word}風險 ${n} 項`,
  columns: ['風險', '可能的影響', '等級', '對策'] as const,
  /** 切到「執行對策後」時，舊等級那顆小章念的字 */
  was: (word: string) => `原本${word}`,
};

export type RiskLevel = 'high' | 'mid' | 'low';

/** 風險等級用狀態圓章表示：高 ✕、中 ？、低 ✓，一定同時印出字 */
export const riskLook: Record<
  RiskLevel,
  { kind: StatusKind; word: string; danger: boolean; meaning: string }
> = {
  high: { kind: 'no', word: '高', danger: true, meaning: '上線前一定要處理' },
  mid: { kind: 'ask', word: '中', danger: false, meaning: '持續觀察' },
  low: { kind: 'ok', word: '低', danger: false, meaning: '可以接受' },
};

export const RISK_LEVELS: RiskLevel[] = ['high', 'mid', 'low'];

/** 容量：3 到 6 項；risk 10 個字以內，impact 16 個字以內，action 26 個字以內（一行） */
export interface Risk {
  risk: string;
  impact: string;
  before: RiskLevel;
  after: RiskLevel;
  action: string;
}

export const RISKS: Risk[] = [
  {
    risk: 'AI 答錯或自己編答案',
    impact: '客人拿到錯的退貨規則，引發客訴',
    before: 'high',
    after: 'mid',
    action: `只根據檢索到的文件回答；信心低於 ${THRESHOLD} 一律轉真人`,
  },
  {
    risk: '個資外洩',
    impact: '違反個資法，品牌信任受損',
    before: 'high',
    after: 'low',
    action: '送出前遮蔽電話與地址；選用不保留資料的模型方案',
  },
  {
    risk: '知識文件過期',
    impact: '回覆跟現行政策不一致',
    before: 'mid',
    after: 'low',
    action: '每份文件標註負責人與到期日；政策異動當天更新',
  },
  {
    risk: '客服同仁不採用',
    impact: '試營運數據失真，系統沒人用',
    before: 'mid',
    after: 'low',
    action: '兩位資深客服全程參與；AI 草稿可以一鍵改寫',
  },
  {
    risk: 'AI 用量超出預算',
    impact: '每月成本超過 2.4 萬',
    before: 'low',
    after: 'low',
    action: '設定每月用量上限與告警；常見問題的回覆先快取',
  },
];

export type RiskView = 'before' | 'after';

export const RISK_VIEWS = [
  { id: 'before', label: '執行對策前' },
  { id: 'after', label: '執行對策後' },
] as const;

/* ── 第 10 頁〈請求決策〉用到（demos.tsx 的 DecisionDemo）────────────────── */

/** 容量：固定 2 項（兩欄）；heading 10 個字以內（一行）；title 12 個字、detail 26 個字以內；next 一行（約 30 個字） */
export const DECISION = {
  kicker: '需要您的決定',
  heading: '今天請您決定兩件事',
  items: [
    {
      title: `核准 ${BUDGET_TOTAL} 萬，1/18 開工`,
      detail: `第一階段預算新台幣 ${BUDGET_TOTAL} 萬元，上線三個月後驗收`,
      who: '決策者：營運主管',
    },
    {
      title: '指派 2 位資深客服',
      detail: '每週 4 小時，參與知識整理與 AI 回覆的覆核',
      who: '決策者：客服主管',
    },
  ],
  /** 卡片下面的一句話：核准之後馬上發生什麼 */
  next: '核准後，第 1 週就開始需求與資料盤點（M1）。',
};
