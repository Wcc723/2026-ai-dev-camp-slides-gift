/**
 * 互動頁（demos.tsx）與圖解（diagrams.tsx）上的字，全部在這裡。
 *
 * 字放在哪裡：
 *   - slides.ts：每一頁的頁名 title、導言 description，以及一般版型頁的內容
 *     （第 1 頁開場、第 7 頁的 CLAUDE.md 與四個重點、第 9 頁總結）。
 *   - 這個檔案：互動頁與圖解上看得到的每一個字，包括按鈕、標籤、單位、圖例，
 *     還有螢幕閱讀器念的名稱（aria-label）。照頁分段，每一段標了「第 N 頁〈頁名〉用到」。
 *   - demos.tsx、diagrams.tsx、agent-run.ts：只管怎麼畫、怎麼動，裡面沒有任何畫面上的字。
 *
 * 換題材時，把這個檔案從頭到尾改一遍，畫面上就不會殘留範本的「記帳小幫手」。
 * 每一段的「容量」是實際塞滿、跑過稽核量出來的上限：超過會溢出或擠成一團，要拆頁或刪字。
 *
 * 寫字的規則：台灣繁體中文、全形標點；一行不要太長，投影出來要看得清楚。
 */
import type {
  FileState,
  StatusKind,
  Tone,
} from '../../../components/demo-kit';

/* ── 第 2 頁〈以前 vs 現在〉用到（demos.tsx 的 BeforeAfterDemo）────────── */

/** 左右兩欄的標題：word 是實心膠囊裡的字（兩個字），text 是後面那句話 */
export const BEFORE_AFTER_HEADINGS = {
  before: { word: '以前', text: '叫 AI 幫我寫' },
  after: { word: '現在', text: '讓 AI 照流程做' },
} as const;

/**
 * 一列一組「以前的痛點 → 現在的做法」。順序剛好是後面幾頁的順序，
 * 講這一頁時可以順便預告：說具體、關卡、檢查清單、規則檔。
 * text 一行（15 個字以內），note 是補充（18 個字以內）。
 * 容量：3 到 5 組（5 組時每張卡變矮，text 仍要一行寫完）。
 */
export const BEFORE_AFTER: readonly {
  before: { text: string; note: string };
  after: { text: string; note: string };
}[] = [
  {
    before: { text: '一句話丟過去，每次結果都不同', note: '沒說範圍，AI 只能自己猜' },
    after: { text: '需求寫具體：範圍、檔案、標準', note: 'AI 不用猜，一次就接近能用' },
  },
  {
    before: { text: 'AI 改了什麼，我說不清楚', note: '出了問題不知道從哪查起' },
    after: { text: '先看計畫，我按允許才動手', note: '改了哪些檔案，一清二楚' },
  },
  {
    before: { text: '改完就交，出錯才發現', note: '沒有固定的檢查步驟' },
    after: { text: '交付前跑一張檢查清單', note: '測試、diff、密鑰，一項一項勾' },
  },
  {
    before: { text: '同樣的規則，每次重講一遍', note: '用 pnpm、元件放哪裡，講到煩' },
    after: { text: '學到的寫進 CLAUDE.md', note: '寫一次，每次對話 AI 都會先讀' },
  },
];

/* ── 第 3 頁〈工作流全貌〉用到（diagrams.tsx 的 WorkflowDiagram）────────── */

/**
 * 容量：固定 5 個階段（圖解是五張卡片橫排，位置算好了）。
 * 階段名稱 2 到 3 個字；說明每行 9 個字以內；owner 6 個字以內。
 * 關卡膠囊與回頭路的字各 18 個字以內，再長會壓到旁邊的卡片。
 */
export interface WorkflowStage {
  /** 階段名稱，兩個字最好看 */
  name: string;
  /** 兩行說明，每行 9 個字以內（卡片只有這麼寬） */
  lines: readonly [string, string];
  /** 誰負責這一段，膠囊裡的字 */
  owner: string;
  tone: Tone;
}

export const WORKFLOW_STAGES: readonly WorkflowStage[] = [
  {
    name: '需求',
    lines: ['說清楚要做什麼', '怎樣才算完成'],
    owner: '我負責',
    tone: 'blue',
  },
  {
    name: '規劃',
    lines: ['AI 先讀專案', '列出要改的檔案'],
    owner: 'AI 提案',
    tone: 'violet',
  },
  {
    name: '實作',
    lines: ['照計畫改程式', '一次只做一件事'],
    owner: 'AI 動手',
    tone: 'acid',
  },
  {
    name: '驗證',
    lines: ['跑測試、看 diff', '親手點一遍畫面'],
    owner: '我把關',
    tone: 'teal',
  },
  {
    name: '回顧',
    lines: ['這次學到的事', '寫回 CLAUDE.md'],
    owner: '我整理',
    tone: 'amber',
  },
];

/** 兩道關卡：after 是「第幾個階段後面」（0 起算），text 是頂端膠囊的字 */
export const WORKFLOW_GATES = [
  { after: 1, text: '關卡：我確認計畫才動手' },
  { after: 3, text: '關卡：清單全勾才交付' },
] as const;

/** 圖解下方兩條回頭的路 */
export const WORKFLOW_LOOPS = {
  retry: '沒過就退回重做',
  next: '下一輪：規則更完整，AI 更懂這個專案',
} as const;

/** 整張圖的文字說明：螢幕閱讀器念的，畫面上不顯示。改了階段或關卡，這一句也要跟著改 */
export const WORKFLOW_TITLE =
  '我的 AI 開發工作流：需求、規劃、實作、驗證、回顧五個階段，兩道由我把關的關卡，驗證沒過退回實作，回顧之後進入下一輪';

/* ── 第 4 頁〈1 需求：說具體〉用到（demos.tsx 的 PromptCompareDemo）────────── */

export type PromptLevelId = 'vague' | 'context' | 'specific';

/** 這一頁固定的字：切換列、右上角的計數、提示詞卡片與兩塊面板的標題 */
export const PROMPT_TEXT = {
  /** 切換列最左邊的字 */
  switchLead: '換一種說法',
  /** 切換列的組名（螢幕閱讀器念的） */
  switchName: '提示詞的版本',
  /** 右上角的計數，組起來是「AI 要自己猜的地方 4 處」 */
  countLead: 'AI 要自己猜的地方',
  countUnit: '處',
  /** 提示詞卡片左上角的標籤 */
  cardLabel: '提示詞',
  /** 標籤旁邊的說明：＋ 是實心的記號，投影機打淡了也看得到 */
  cardWhere: '貼到 Claude Code・＋ 是這一版新加的',
  /** 複製鈕念的名稱：「複製提示詞」 */
  copyWhat: '提示詞',
  /** ＋ 記號念的字（螢幕閱讀器） */
  addedMark: '這一版新加的',
  /** 左下面板的標題 */
  replyTitle: 'AI 的第一句回覆',
  /** 右邊面板的標題：「四件事」要跟 PROMPT_ASPECTS 的數量一致 */
  aspectsTitle: '四件事，AI 是照做還是自己猜',
} as const;

/**
 * 右邊「AI 拿到之後」要比較的四件事，每件 5 個字以內。
 * 容量：3 到 5 件（每個版本的 aspects 要一樣多件，順序跟這裡一樣）。
 */
export const PROMPT_ASPECTS = ['篩選什麼', '放在哪裡', '怎麼寫', '怎樣算完成'] as const;

/** 圓章旁邊的字：照你說的、自己猜、沒交代 */
export const ASPECT_WORD: Record<StatusKind, string> = {
  ok: '照你說的',
  ask: 'AI 自己猜',
  no: '沒交代',
  partly: '猜對一半',
};

/**
 * 提示詞的三個版本。容量：固定 3 個版本（切換列放得下 4 個，但右上角的數字就是在講「從 4 降到 0」）；
 * prompt 最多 5 行、每行 22 個字以內（卡片高度固定，第 6 行會被切掉）；
 * reply 2 行以內（約 45 個字）；aspects 每句 14 個字以內；verdict 15 個字以內。
 */
export interface PromptLevel {
  id: PromptLevelId;
  /** 切換膠囊上的字 */
  label: string;
  /** 膠囊裡小一號的補充 */
  note: string;
  /** 提示詞原文：畫面顯示、一鍵複製的都是這段字 */
  prompt: string;
  /** 這一版新加的是第幾行（0 起算），行首會加一顆實心的「＋」，再標上底色 */
  marks: readonly number[];
  /** AI 的第一句回覆 */
  reply: string;
  /** 每一件事 AI 會怎麼做，順序跟 PROMPT_ASPECTS 一樣 */
  aspects: readonly { kind: StatusKind; text: string }[];
  /** 最下面的一句結論，20 個字以內 */
  verdict: { kind: StatusKind; text: string };
}

export const PROMPT_LEVELS: readonly PromptLevel[] = [
  {
    id: 'vague',
    label: '模糊',
    note: '一句話',
    prompt: '幫我加一個篩選功能。',
    marks: [],
    reply: '好的！我新增了一個 FilterPage 頁面，可以用日期篩選，順便裝了 react-select 套件。',
    aspects: [
      { kind: 'ask', text: '日期？金額？還是分類？' },
      { kind: 'ask', text: '可能另開一個新頁面' },
      { kind: 'ask', text: '可能多裝一個沒看過的套件' },
      { kind: 'no', text: '沒說，做完就直接交' },
    ],
    verdict: { kind: 'no', text: '要猜 4 處，得來回改好幾輪' },
  },
  {
    id: 'context',
    label: '加背景',
    note: '＋範圍',
    prompt: '在記帳小幫手的支出列表，加上分類篩選。\n分類有：餐飲、交通、娛樂、其他。',
    marks: [0, 1],
    reply: '好的！我在支出列表上方加了分類下拉選單，另外寫了一個 Dropdown 元件。',
    aspects: [
      { kind: 'ok', text: '依分類：餐飲、交通、娛樂、其他' },
      { kind: 'ok', text: '支出列表的上方' },
      { kind: 'ask', text: '可能自己刻一個下拉選單' },
      { kind: 'no', text: '沒說，做完就直接交' },
    ],
    verdict: { kind: 'partly', text: '方向對了，細節還要再修' },
  },
  {
    id: 'specific',
    label: '具體',
    note: '＋檔案＋標準',
    prompt:
      '在記帳小幫手的支出列表，加上分類篩選。\n分類有：餐飲、交通、娛樂、其他。\n改 ExpenseList.tsx，沿用現有的 Select 元件。\n完成標準：只顯示選到的分類，pnpm test 全部通過。\n動手前先列出要改的檔案，等我確認。',
    marks: [2, 3, 4],
    reply: '計畫：改 ExpenseList.tsx、新增 filter.test.ts，沿用 Select 元件。可以開始嗎？',
    aspects: [
      { kind: 'ok', text: '依分類：餐飲、交通、娛樂、其他' },
      { kind: 'ok', text: '只改 ExpenseList.tsx' },
      { kind: 'ok', text: '沿用現有的 Select 元件' },
      { kind: 'ok', text: '先給我看計畫，測試全過才回報' },
    ],
    verdict: { kind: 'ok', text: '一次就接近能用' },
  },
];

/* ── 第 5 頁〈2–3 規劃與實作：關卡在我〉用到（demos.tsx 的 AgentRunDemo）────── */

/** 這一頁固定的字：終端機的外框、關卡卡片的按鈕、右邊兩塊面板的標題 */
export const RUN_TEXT = {
  /** 上方階段列最左邊的小標籤：這一段播的是哪個例子 */
  example: '以分類篩選為例',
  /** 階段列的組名（螢幕閱讀器念的） */
  phasesName: '實作的階段',
  /** 終端機標題列：左邊是資料夾，右邊是工具名稱 */
  windowTitle: '~/expense-app',
  windowRight: 'Claude Code',
  /** 終端機的名稱（螢幕閱讀器念的） */
  windowName: 'Claude Code 的終端機',
  /** 終端機第一行打的指令 */
  launch: 'claude',
  /** 計畫上面那一行 */
  planTitle: '計畫：',
  /** 關卡卡片：標題、兩顆按鈕 */
  gateTitle: '需要你確認',
  yes: '允許',
  no: '先不要',
  /** 停在關卡時，終端機最後一行（後面有閃爍的游標） */
  waiting: '等你決定',
  /** 右上面板的標題；檔案還沒建立時虛線框裡的字 */
  filesTitle: 'AI 動到的檔案',
  fileMissing: '還沒有',
  /** 右下面板的標題，與兩列前面的膠囊字（膠囊寬 64，2 個字以內） */
  nowTitle: '現在誰在做什麼',
  ai: 'AI',
  me: '我',
} as const;

/**
 * 實作的五個階段：name 是上方膠囊的字，ai／me 是右下「現在」卡片裡，
 * 這一格 AI 在做什麼、我在做什麼。第 RUN_GATE 格是「等我確認」，AI 會停在這裡等人按。
 * 容量：固定 5 格（RUN_HOLD、RUN_FILES 的 states 都照 5 格寫）；name 4 個字以內，
 * ai／me 各 13 個字以內（一行寫完）。
 */
export const RUN_STEPS: readonly { name: string; ai: string; me: string }[] = [
  { name: '讀專案', ai: '讀規則檔和相關的檔案', me: '等它讀完，先不插手' },
  { name: '列計畫', ai: '列出要改的 2 個檔案', me: '看計畫合不合理' },
  { name: '等我確認', ai: '停下來，等我決定', me: '按「允許」或「先不要」' },
  { name: '改程式', ai: '只改計畫裡的檔案', me: '看它動了哪些檔案' },
  { name: '跑測試', ai: '跑測試，回報結果', me: '確認測試全部通過' },
];

/** 第幾格是「等我確認」 */
export const RUN_GATE = 2;

/** 等我確認時，右下卡片的標題：對回第 3 頁圖解的第一道關卡 */
export const RUN_GATE_LABEL = '關卡 1：我確認計畫才動手';

/** 每一格停多久（毫秒）。到了 RUN_GATE 會一直停著，等人按「允許」之後再過這麼久才往下 */
export const RUN_HOLD: readonly number[] = [1600, 1900, 700, 1500];

/** 終端機裡你打的那句話 */
export const RUN_REQUEST = '照 CLAUDE.md，在支出列表加上分類篩選';

/** AI 讀了哪些檔 */
export const RUN_READING = '讀取 CLAUDE.md、ExpenseList.tsx、Select.tsx';

/** AI 列的計畫。容量：2 到 3 行，每行 26 個字以內（終端機高度固定，行數多了測試結果會被擠出去） */
export const RUN_PLAN = [
  '1. 改 ExpenseList.tsx：上方加分類下拉選單',
  '2. 新增 filter.test.ts：四種分類各測一次',
] as const;

/** 關卡卡片上的問題，與按下去之後終端機留下的一行紀錄 */
export const RUN_ASK = '要照這個計畫，修改 2 個檔案嗎？';
export const RUN_ANSWER = {
  yes: '你選了「允許」：照計畫修改 2 個檔案',
  no: '你選了「先不要」：一個檔案都不改',
} as const;

/** 按「允許」之後 AI 做的事 */
export const RUN_EDITS = ['已修改 ExpenseList.tsx（+38 −4）', '已新增 filter.test.ts（+24）'] as const;
export const RUN_TEST_CMD = 'pnpm test';
export const RUN_TEST_RESULT = '12 passed，0 failed';

/** 按「先不要」之後 */
export const RUN_DECLINED = {
  reply: '好，先不改。計畫哪裡要調整？直接告訴我。',
  ai: '一個檔案都沒動',
  me: '說清楚計畫哪裡要改',
  verdict: 'AI 停手，等你調整計畫',
} as const;

/** 跑完之後的結論 */
export const RUN_DONE = '測試通過，改了 2 個檔案';

/**
 * 右上「AI 動到的檔案」。states 依序是第 0、1、2、3、4 格的狀態；
 * null 表示那時候檔案還不存在（畫一個虛線的空位，版面不會跳）。
 * 容量：4 個檔案（每個方塊寬 150）；檔名 15 個半形字以內，再長副檔名會被擠到第二行。
 */
export const RUN_FILES: readonly {
  name: string;
  states: readonly (FileState | null)[];
}[] = [
  { name: 'CLAUDE.md', states: ['reading', 'idle', 'idle', 'idle', 'idle'] },
  {
    name: 'ExpenseList.tsx',
    states: ['reading', 'idle', 'idle', 'modified', 'modified'],
  },
  { name: 'Select.tsx', states: ['reading', 'idle', 'idle', 'idle', 'idle'] },
  { name: 'filter.test.ts', states: [null, null, null, 'new', 'new'] },
];

/* ── 第 6 頁〈4 驗證：交付前檢查〉用到（demos.tsx 的 ShipChecklistDemo）────── */

/** 這一頁固定的字：清單下面的提示、右邊卡片的標題、進度環的單位、還沒勾完時的狀態 */
export const CHECK_TEXT = {
  /** 清單下面的一句話（講者的操作也是這句：我親自確認過才點） */
  hint: '一項一項點：我親自確認過，才勾。',
  /** 勾過任何一項之後出現的按鈕 */
  reset: '重新勾選',
  /** 右邊卡片的標題 */
  changesTitle: '這次的改動',
  /** 進度環數字下面的字 */
  ringUnit: '項已檢查',
  /** 還沒勾完時，右下角的狀態（n 是還剩幾項） */
  left: (n: number) => `還有 ${n} 項沒檢查`,
  /** 這些詞不要從中間斷行（指令、檔名） */
  noBreak: ['pnpm test'],
};

/**
 * 交付前的檢查清單：title 9 個字以內（左欄寬 290），detail 16 個字以內。
 * 容量：4 到 7 項（7 項時每列變矮，detail 仍要一行寫完）。
 */
export const CHECK_ITEMS: readonly { title: string; detail: string }[] = [
  { title: '測試全部通過', detail: '跑 pnpm test，一個紅字都沒有' },
  { title: '每一行 diff 都看過', detail: '看得懂改了什麼，才算數' },
  { title: '親手點過一遍畫面', detail: '四種分類都切換看看' },
  { title: '沒有多改別的檔案', detail: '程式只動了計畫裡的 2 個檔案' },
  { title: '沒有密鑰外洩', detail: '.env 和 API 金鑰沒進版控' },
  { title: '學到的寫回規則檔', detail: '這次踩的坑補進 CLAUDE.md' },
];

/**
 * 右邊「這次的改動」卡片：CHANGE_TITLE 一行 20 個字以內，CHANGE_FILES 容量 2 到 4 個檔案。
 * kind：new 新增、modified 已修改、lesson 回顧時我自己補的（不是 AI 改的，所以不算「多改」）
 */
export const CHANGE_TITLE = 'feat：支出列表加上分類篩選';
export const CHANGE_FILES: readonly {
  name: string;
  kind: 'new' | 'modified' | 'lesson';
  lines: string;
}[] = [
  { name: 'ExpenseList.tsx', kind: 'modified', lines: '+38 −4' },
  { name: 'filter.test.ts', kind: 'new', lines: '+24' },
  { name: 'CLAUDE.md', kind: 'lesson', lines: '+1' },
];

/** 改動清單上的小標籤：字與顏色 */
export const CHANGE_LOOK: Record<
  'new' | 'modified' | 'lesson',
  { word: string; tone: Tone }
> = {
  new: { word: '新增', tone: 'teal' },
  modified: { word: '已修改', tone: 'amber' },
  lesson: { word: '回顧時我補的', tone: 'blue' },
};

/** 全部勾完之後的結論，20 個字以內（右下角的狀態列） */
export const CHECK_DONE = '可以交付了：開 PR 吧';

/* ── 第 8 頁〈成果〉用到（demos.tsx 的 ResultsDemo）──────────────────── */

/**
 * 導入前後的對照。數字都是示意：換成你自己的紀錄，拿掉 RESULTS_NOTE 裡的「示意」。
 * before 會畫上刪除線，after 是大字；why 一句話講「為什麼變快」。
 * 容量：3 到 6 列；task 10 個字以內，before 6 個字以內，after 5 個字以內，why 14 個字以內。
 */
export const RESULTS: readonly {
  task: string;
  before: string;
  after: string;
  why: string;
}[] = [
  { task: '讀懂一個陌生的專案', before: '半天', after: '1 小時', why: '先請 AI 畫出資料夾地圖' },
  { task: '做一個小功能', before: '1 天', after: '3 小時', why: '規則檔省掉重複交代' },
  { task: '修一個 bug', before: '2 小時', after: '40 分鐘', why: '先讓 AI 重現問題再修' },
  { task: '寫測試', before: '常常跳過', after: '每次都有', why: '寫進完成標準，AI 自己會跑' },
  { task: '交付前檢查', before: '憑感覺', after: '6 項清單', why: '漏改、密鑰外洩少很多' },
];

/** 表頭與表格下方的一句話 */
export const RESULTS_COLUMNS = ['工作', '導入前', '導入後', '差在哪'] as const;
export const RESULTS_NOTE = '時間都是示意。重點不是數字，而是哪一段變快、為什麼。';
