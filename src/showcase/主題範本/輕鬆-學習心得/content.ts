/**
 * 互動頁（demos.tsx）與路線圖（diagrams.tsx）上的字，全部集中在這裡：
 * 改字、改題目、改提示詞，只要動這個檔案。
 *
 * 字放在哪裡：
 *   - slides.ts：每一頁的頁名 title、導言 description，第 2 頁左邊的四點、第 6 頁的程式碼、
 *     第 7 頁的前後對照表、第 9 頁左邊的四件事。
 *   - 這個檔案：其他畫面上看得到的每一個字，包括按鈕、標籤、單位、提示句，
 *     還有螢幕閱讀器念的名稱（aria-label）。照頁分段，每一段標了「第 N 頁〈頁名〉用到」。
 *   - demos.tsx、diagrams.tsx、curve.ts：只管怎麼畫，裡面沒有任何畫面上的字。
 *
 * 範例內容全部是虛構的（「小安」不是真人），換成你自己的 30 天。
 * 每一段的「容量」是實際塞滿、跑過稽核量出來的上限：超過會溢出或擠成一團，要拆頁或刪字。
 * 每個陣列的長度是設計過的：
 * - WEEKS 固定 4 週（時間軸是四欄）
 * - PITFALLS 固定 3 張（翻牌卡是三欄）
 * - PROMPTS 固定 3 段（三欄）
 * - QUIZ 3 到 4 題
 * 想改欄數的話，到 demos.tsx 把對應的 grid-cols-* 一起改掉。
 *
 * 有些字是用函式寫的，例如 (n: number) => `坑 ${n}`：
 * 反引號裡 ${…} 以外的字都可以改，${…} 是程式帶進來的數字或句子，保留它。
 */

import type { Tone } from '../../../components/demo-kit';

/* ── 第 1 頁〈開場〉用到（demos.tsx 的 CoverDemo）；speaker 與 event 第 10 頁〈謝謝〉也會用到 ── */

/**
 * 封面。speaker（頭像、名字、身分）加 event 就是署名，封面與謝謝頁的左下角都會顯示。
 * 容量：kicker 10 個字以內；headingMarked 4 個字、headingRest 7 個字以內（124px，各一行）；
 * lead 20 個字以內（一行）；speaker.role 16 個字、event 10 個字以內；
 * stats 固定 3 個（value 3 個字、label 8 個字以內）；notes 固定 3 張（text 10 個字、sub 12 個字以內）。
 */
export const COVER = {
  kicker: '學習心得分享',
  /** 大標分兩行：第一行會畫上螢光筆 */
  headingMarked: '30 天',
  headingRest: 'AI 學習心得',
  lead: '從不敢按 Enter，到每天都離不開它。',
  speaker: {
    /** 頭像圓圈裡的一個字 */
    initial: '安',
    name: '小安',
    role: '前端新手・AI 開發進化營學員',
  },
  event: '2026.12 讀書會',
  /** 封面下方的三個數字 */
  stats: [
    { value: '30', unit: '天', label: '每天至少用一次' },
    { value: '126', unit: '次', label: '跟 AI 的對話' },
    { value: '3', unit: '個', label: '做出來的小工具' },
  ],
  /** 右邊那疊便利貼：第幾天、一句話、補一句 */
  notes: [
    { day: 'DAY 1', text: '連要問什麼都不知道', sub: '對著輸入框發呆十分鐘', tone: 'coral' },
    { day: 'DAY 14', text: '第一次寫 CLAUDE.md', sub: '終於不用每次重講規則', tone: 'amber' },
    { day: 'DAY 30', text: '一個人做完小工具', sub: '而且每一行都看得懂', tone: 'teal' },
  ] satisfies { day: string; text: string; sub: string; tone: Tone }[],
};

/* ── 第 2 頁〈我為什麼開始〉用到（右欄 demos.tsx 的 ChallengeDemo）──────── */

/** 容量：rules 3 條（4 條也放得下），一條一行、13 個字以內；heading 8 個字以內；stamp 3 個字以內 */
export const CHALLENGE = {
  title: '30 天挑戰書',
  heading: '我跟自己約好',
  rules: ['每天至少用 AI 做一件真的事', '每天寫三行筆記', '卡住超過 30 分鐘就問'],
  /** 簽名欄：上面的小字、簽名 */
  signerLabel: '立約人',
  signer: '小安',
  date: '2026.11.01',
  stamp: '開始！',
};

/* ── 第 3 頁〈30 天時間軸〉用到（demos.tsx 的 TimelineDemo）────────────── */

/** 這一頁固定的字：曲線上的標籤、選週按鈕的組名、下方詳情的標題 */
export const WEEK_TEXT = {
  /** 曲線上每一點的標籤：一般的點、選到的那一點 */
  mood: (mood: number) => `信心 ${mood}`,
  moodActive: (mood: number) => `信心 ${mood} / 5`,
  /** 整條曲線的說明（螢幕閱讀器念的）；list 是「第 1 週 2 分、第 2 週 1 分…」 */
  curveName: (list: string) => `四週的信心值（滿分 5）：${list}`,
  curveItem: (label: string, mood: number) => `${label} ${mood} 分`,
  /** 四顆選週按鈕的組名（螢幕閱讀器念的） */
  pickName: '選一週',
  /** 下方詳情：左欄標題、右邊兩塊的標題 */
  didTitle: (label: string) => `${label}，我做了這些事`,
  stuck: '卡在哪',
  fix: '怎麼過的',
};

/**
 * 容量：固定 4 週；label 4 個字、days 10 個半形字、title 9 個字以內；moodNote 5 個字以內；
 * did 固定 3 項，每項 16 個字以內（一行）；stuck、fix 各 26 個字以內（一行）。
 */
export interface Week {
  label: string;
  days: string;
  title: string;
  /** 那週的信心值 1–5，會畫成上面那條曲線 */
  mood: number;
  /** 曲線上這一點旁邊的小註解（選填，例如低谷寫「最想放棄」） */
  moodNote?: string;
  did: string[];
  stuck: string;
  fix: string;
}

export const WEEKS: Week[] = [
  {
    label: '第 1 週',
    days: 'Day 1–7',
    title: '先聊天，不敢動手',
    mood: 2,
    did: [
      '每天問 AI 一個程式問題',
      '把看不懂的錯誤訊息貼給它翻譯',
      '裝好 Claude Code，但只敢讓它讀檔',
    ],
    stuck: '不知道要問什麼，常常對著輸入框發呆。',
    fix: '改成把今天卡住的那一行貼給它，問題自己就出現了。',
  },
  {
    label: '第 2 週',
    days: 'Day 8–14',
    title: '撞牆期',
    mood: 1,
    moodNote: '最想放棄',
    did: [
      '第一次讓 AI 直接改我的專案',
      '一口氣叫它做完整個登入頁',
      '花兩天收拾它改壞的地方',
    ],
    stuck: '一次要它做太多，改了 14 個檔案，我一個都看不懂。',
    fix: '一次只給一個目標，改完先看 diff 再繼續。',
  },
  {
    label: '第 3 週',
    days: 'Day 15–21',
    title: '開始有手感',
    mood: 3,
    did: [
      '寫了第一份 CLAUDE.md',
      '把常用的提示詞存成筆記',
      '每次改完都請它跑 npm test',
    ],
    stuck: '對話聊太久，它會忘記一開始的約定。',
    fix: '約定寫進 CLAUDE.md，聊超過一小時就開新對話。',
  },
  {
    label: '第 4 週',
    days: 'Day 22–30',
    title: '做出自己的小工具',
    mood: 4,
    did: [
      '自己規劃，讓 AI 實作一個打卡小工具',
      '先請它列計畫，我確認了才動手',
      '在讀書會分享這 30 天',
    ],
    stuck: '想加的功能越來越多，差點做不完。',
    fix: '先列出這一版一定要有的三件事，其他留到下一版。',
  },
];

/* ── 第 4 頁〈我踩過的坑〉用到（demos.tsx 的 PitfallsDemo，翻牌卡）───────── */

/** 這一頁固定的字：卡片正反面的標籤與提示、上方的計數與按鈕 */
export const PITFALL_TEXT = {
  /** 卡片左上角的標籤 */
  tag: (n: number) => `坑 ${n}`,
  /** 正面：標籤旁的小字、最下面的提示膠囊 */
  guess: '先猜猜看',
  flipHint: '點一下翻牌',
  /** 背面：標籤旁的小字、下方框的標題、最下面的提示 */
  after: '後來……',
  lesson: '我學到',
  flipBack: '再點一下蓋回去',
  /** 上方的計數，組起來是「已翻開 1 / 3 張」 */
  countLead: '已翻開',
  countUnit: '張',
  /** 右上角的按鈕 */
  openAll: '全部翻開',
  closeAll: '全部蓋回去',
  /** 卡片念的名稱（螢幕閱讀器）：正面、背面 */
  frontName: (n: number, question: string) => `坑 ${n}：${question} 點一下翻牌`,
  backName: (n: number, result: string, lesson: string) =>
    `坑 ${n} 的結果：${result} 我學到：${lesson}`,
};

export interface Pitfall {
  /** 正面：先讓台下猜 */
  question: string;
  /** 背面：後來發生什麼事 */
  result: string;
  /** 背面：我學到什麼 */
  lesson: string;
}

/** 容量：固定 3 張；question 22 個字以內（兩行）；result 26 個字以內（兩行）；lesson 22 個字以內 */
export const PITFALLS: Pitfall[] = [
  {
    question: '我叫 AI「把程式改好一點」，它做了什麼？',
    result: '改了 14 個檔案，連我沒叫它動的 CSS 都換掉了。',
    lesson: '一次只給一個目標，講清楚可以動哪些檔案。',
  },
  {
    question: 'AI 說「改好了，測試都通過」，真的嗎？',
    result: '它根本沒跑測試，只是覺得應該會過。',
    lesson: '請它把 npm test 的結果貼出來，我自己再看一次。',
  },
  {
    question: '同一個對話聊了三小時，後來怎麼了？',
    result: '它忘了一開始的約定，又把命名改回舊的寫法。',
    lesson: '約定寫進 CLAUDE.md，聊太久就開新對話。',
  },
];

/* ── 第 5 頁〈我最常用的三個提示詞〉用到（demos.tsx 的 PromptsDemo）────────── */

/** 這一頁固定的字：提示詞卡片左上角的標籤、旁邊的說明、下方框的標題 */
export const PROMPT_TEXT = {
  cardLabel: '提示詞',
  cardWhere: '貼到 Claude Code',
  why: '為什麼好用',
};

export interface SavedPrompt {
  title: string;
  when: string;
  /** 照原文顯示、按複製就是這段字（\n 是換行） */
  text: string;
  /** 要畫底色的行（0 起算）。底色是主題的第二強調色，每套主題不同，說明時不要講「黃色」 */
  marks: number[];
  why: string;
}

/**
 * 容量：固定 3 段；title 4 個字、when 12 個字以內；
 * text 最多 5 行、每行 14 個字以內（卡片窄，再長會換行）；why 24 個字以內（兩行）。
 */
export const PROMPTS: SavedPrompt[] = [
  {
    title: '開工前',
    when: '打開一個陌生的專案時',
    text: '先不要改任何檔案。\n讀完這個專案，用五句話告訴我\n它在做什麼、從哪個檔案開始跑，\n最後列出你不確定的地方。',
    marks: [0],
    why: '先讓它讀、不讓它猜，還逼它說出哪裡不懂。',
  },
  {
    title: '卡住時',
    when: '看到一大串紅字的時候',
    text: '這段錯誤我看不懂：\n（貼上錯誤訊息）\n請用新手聽得懂的話說明原因，\n給我兩種修法，先不要直接改。',
    marks: [3],
    why: '先不要直接改，我才看得懂，下次不用再問。',
  },
  {
    title: '收尾時',
    when: 'AI 說「改好了」的那一刻',
    text: '改完之後請你：\n1. 跑一次 npm test，貼上結果\n2. 列出改了哪些檔案、為什麼\n3. 告訴我怎麼自己驗一次',
    marks: [1],
    why: '它說完成不算數，測試和我自己驗過才算。',
  },
];

/* ── 第 6 頁〈我的第一個小工具〉用到（右欄 demos.tsx 的 StreakDemo）─────────── */

/**
 * 這一段跟第 6 頁左邊的程式碼綁在一起，不是自由填字的欄位，所以沒有標容量：
 * 換成你自己的程式碼時，連右邊的 StreakDemo 一起換，改完重跑一次稽核。
 */
export const STREAK = {
  goal: 30,
  /** 一開始已經打卡幾天（設成 28，按兩三下就看得到上限的差別） */
  start: 28,
  url: 'localhost:5173',
  /**
   * 右邊那張小 diff 卡：我自己補的三行（就是左邊程式碼亮起來的第 6、11、12 行）。
   * 換成你自己的程式碼時，這三行要跟 slides.ts 的 STREAK_CODE 一致。
   */
  added: [
    'const done = days >= GOAL;',
    '<button disabled={done} …>',
    "{done ? '30 天達成！' : '今天也有學'}",
  ],
};

/**
 * 這一頁固定的字：切換鈕、那三行的說明、小工具畫面裡的字、最下面的結論。
 * 「左邊第 6、11、12 行」要跟 slides.ts 第 6 頁的 highlightLines 一致。
 */
export const STREAK_TEXT = {
  /** 右上角：小標、切換鈕的組名（螢幕閱讀器念的）、兩個選項 */
  title: '跑起來的樣子',
  versionsName: '版本',
  versions: { ai: '少了這三行', mine: '補上這三行' },
  /** 那三行的狀態：補上了／還沒補 */
  fixed: '補上了：左邊第 6、11、12 行',
  missing: '還沒補：左邊第 6、11、12 行',
  /** 瀏覽器視窗：名稱（螢幕閱讀器念的）、右上角的重來鈕 */
  appName: '打卡小工具',
  restart: '重來',
  /** 大字「連續學習 28 天」的前後兩段，與進度條左邊的起點 */
  counterLead: '連續學習',
  counterUnit: '天',
  start: 'Day 0',
  /** 小工具裡的按鈕：平常、達成之後（要跟程式碼第 12 行的字一樣） */
  button: '今天也有學',
  buttonDone: '30 天達成！',
  /** 最下面的結論：停住了、超過了、還沒按到上限時的提示 */
  done: '停在 30 天，不會再加',
  over: (days: number) => `${days} 天？進度條早就滿了`,
  hint: (goal: number) => `多按幾下「今天也有學」，看超過 ${goal} 天會怎樣。`,
};

/* ── 第 8 頁〈小測驗〉用到（demos.tsx 的 QuizDemo）──────────────────── */

/** 這一頁固定的字：題號、選項的標記、回饋列、右邊的得分欄 */
export const QUIZ_TEXT = {
  /** 左上角：題號、題數說明 */
  number: (n: number) => `第 ${n} 題`,
  meta: (total: number) => `共 ${total} 題・單選`,
  /** 選項的組名（螢幕閱讀器念的）；答題後選項右邊的圓章字 */
  optionsName: '選項',
  right: '正解',
  picked: '你選的',
  /** 回饋列：答對／答錯的第一句、下一題按鈕、答題前的虛線框 */
  correct: '答對了！',
  wrong: '差一點！',
  next: '下一題',
  waiting: '選一個答案，馬上揭曉',
  /** 右邊得分欄：標題、每題的狀態、重來的按鈕、還沒答完時的提示 */
  scoreTitle: '目前得分',
  unanswered: '還沒答',
  gotRight: '答對',
  gotWrong: '答錯',
  again: '再玩一次',
  pending: (total: number) => `${total} 題都答完，這裡會告訴你結果。`,
};

export interface QuizItem {
  question: string;
  options: string[];
  /** 正確答案是第幾個選項（0 起算） */
  answer: number;
  /** 選完之後的一句解釋 */
  why: string;
}

/*
 * 題目寫成「情境」，不要照抄第 7 頁表格的句子：
 * 不然測驗會變成「找剛剛看過的那句」，台下不用想就答得出來。
 */
/** 容量：3 到 4 題；question 30 個字以內（一行）；options 固定 3 個，每個 30 個字以內（一行）；why 26 個字以內 */
export const QUIZ: QuizItem[] = [
  {
    question: 'AI 回你「改好了，測試都通過」，你接下來做什麼？',
    options: [
      '直接 commit，推上去',
      '打開畫面點一遍，再看它改了哪些檔案',
      '請 AI 再保證一次「真的都過了」',
    ],
    answer: 1,
    why: 'AI 很快，但驗收是我的工作：自己看過才算完成。',
  },
  {
    question: '昨天才講過的命名規則，今天 AI 又改回舊寫法了，怎麼辦？',
    options: [
      '再提醒它一次，叫它這次一定要記住',
      '換一個更貴的模型試試看',
      '把命名規則寫進 CLAUDE.md，之後每次都會讀到',
    ],
    answer: 2,
    why: 'CLAUDE.md 每次開新對話都會被讀到，比在對話裡重講可靠。',
  },
  {
    question: '哪一句提示詞最可能一次就成功？',
    options: [
      '只改 LoginForm.tsx，讓按鈕在手機上不被切掉，改完截圖給我',
      '幫我把網站改好看一點',
      '修一下 bug',
    ],
    answer: 0,
    why: '目標、範圍、怎樣算完成都講清楚，AI 就不用猜。',
  },
];

/** 答完之後的結論（依答對題數），每句 15 個字以內 */
export function quizVerdict(score: number, total: number) {
  if (score === total) return '全對！比 30 天前的我還強';
  if (score >= total - 1) return `答對 ${score} 題，已經很有手感`;
  return '沒關係，我第一次也只對 1 題';
}

/* ── 第 9 頁〈收穫與下一步〉用到（右欄 diagrams.tsx 的 NextStepsDiagram）──────── */

/**
 * 右欄的路線圖。容量：固定 3 站；title 8 個字以內；start 10 個半形字、goal 8 個半形字以內；
 * stops 的 days 12 個半形字以內，text 12 個字以內（再長會超出卡片）。
 */
export const NEXT_STEPS = {
  title: '接下來 30 天',
  sub: 'Day 31 → Day 60',
  start: '現在：Day 30',
  goal: 'Day 60',
  /** 整張圖的說明（螢幕閱讀器念的）；list 是三站的「Day 31–40 把 CLAUDE.md 寫完整，…」 */
  diagramName: (list: string) => `接下來 30 天的路線圖：${list}`,
  /** 路上的三站 */
  stops: [
    { days: 'Day 31–40', text: '把 CLAUDE.md 寫完整' },
    { days: 'Day 41–50', text: '讓 Agent 跑完一個功能' },
    { days: 'Day 51–60', text: '在社群分享第二集' },
  ],
};

/* ── 第 10 頁〈謝謝〉用到（demos.tsx 的 ThanksDemo，跟封面同一疊便利貼的樣子）──── */

/**
 * 容量：kicker 6 個字以內；大標第一行 headingBefore 3 個字，第二行 headingMarked 加 headingAfter 共 5 個字以內；
 * lead 24 個字以內（一行）；notes 固定 3 張，text 10 個字（網址約 20 個半形字）、sub 12 個字以內。
 */
export const THANKS = {
  kicker: '謝謝大家',
  /** 大標分兩段：中間那段會畫上螢光筆 */
  headingBefore: '下一個',
  headingMarked: '30 天',
  headingAfter: '見',
  lead: '有問題歡迎直接問我，答不出來的，我回去問 AI。',
  /**
   * 右邊三張便利貼。⚠ 換成你自己的連結與聯絡方式：
   * example.com 是保留給範例用的網址，不會連到任何人。
   * mono：網址、指令這種字用等寬字。
   */
  notes: [
    { label: '共筆', text: 'example.com/30-days', sub: '筆記和三段提示詞都在這裡', tone: 'teal', mono: true },
    { label: '找我', text: '讀書會群組找小安', sub: '卡住了歡迎來問，一起想', tone: 'amber', mono: false },
    { label: 'DAY 60', text: '第二集見', sub: '讓 Agent 跑完一個功能', tone: 'coral', mono: false },
  ] satisfies { label: string; text: string; sub: string; tone: Tone; mono: boolean }[],
};

