import type { Accent, TableCell } from '../../../types/slide';

/**
 * 這本書與這次聚會的資料，以及互動頁、圖解上的每一個字。
 *
 * 換一本書：這個檔 + slides.ts 就是全部要改的地方。
 *   - slides.ts   每一頁的頁首（title）、導言（description）、封面的 kicker 與 lead、
 *                 第 2、9 頁的條列、第 4 頁的表頭與表格下方的註、第 6 頁的兩段範例
 *   - 這個檔      書、目錄、金句、核心概念（第 4 頁的表格整張由它產生）、討論題、下次聚會，
 *                 以及互動頁與圖解上的每一個字（標題、標籤、按鈕、說明句、SVG 裡的字）
 *   demos.tsx、diagrams.tsx 只負責「怎麼畫」，裡面沒有任何會顯示在畫面上的字，換一本書不用動。
 *
 * 依頁分組（頁碼是範本原本的順序）：
 *   共用                        BOOK、CONCEPTS、CHAPTERS（與 TODAY_CHAPTERS 等）、SESSION、pageLabel
 *   第 1 頁〈開場〉              BOOK（右邊的書封）、SESSION（大標題、署名）
 *   第 2 頁〈今天的範圍〉        CHAPTERS、TOC_TEXT
 *   第 3 頁〈書中金句〉          QUOTES、QUOTE_TEXT
 *   第 4 頁〈核心概念〉          CONCEPTS（一個概念一列，表頭在 slides.ts）
 *   第 5 頁〈概念之間的關係〉    CONCEPTS（一個概念一個方塊）、CONCEPT_MAP
 *   第 7 頁〈少了一段會怎樣〉    PROMPT_PARTS、CHECK_TEXT（這本虛構書專用，換書通常整頁刪掉）
 *   第 8 頁〈討論題〉            QUESTIONS、DISCUSS_TEXT
 *   第 9 頁〈結論與下次預告〉    NEXT_SESSION
 *   刪掉某一頁時，這裡對應的常數可以留著不管（沒用到不會出錯），也可以一起刪。
 *
 * 容量：每一組常數上面都寫了「最多幾項、每項幾個字」，那是五套主題都實際塞滿、
 *   跑過溢出與對比稽核（包括點完每一顆按鈕之後）的上限。超過就拆成兩頁，或把字改短。
 *
 * ⚠ 《寫給工程師的提示工程》是虛構的書：作者、章節、頁碼與引文都是示範用的。
 *    換成真的書時，引文請照原書一字不改，並標上正確的頁碼。
 *    手邊沒有書、還查不到頁碼：頁碼先寫 0（畫面上不顯示），並列進待補清單，不要自己編。
 */

/* ════════════════════════════════════════════════════════════
 * 共用
 * ════════════════════════════════════════════════════════════ */

/**
 * 頁碼的寫法：目錄、金句、下次範圍都用它（要寫「第 52 頁」就改這裡）。
 * 還沒查到頁碼寫 0，畫面不顯示，記得列進待補清單：
 * 目錄那一章不畫頁碼與點線、金句卡片的標頭改顯示章節、下次範圍不接「p.○ 起」。
 */
export const pageLabel = (page: number) => (page > 0 ? `p.${page}` : '');

/**
 * 第 1 頁右邊的書封。容量：titleLines 最多 3 行，中文每行 6 個字以內，
 * 英文書名每行約 11 個字母（全大寫的字比較寬，約 10 個）；subtitle 中文 24 個字、英文約 50 個字母以內（兩行）。
 * 有一行比這長時，書名整組會自動縮小一階（最小 38px，不會折行），例如 'A Philosophy' 12 個字母
 * 在輕鬆主題（框線 3px）會縮一階；縮到最小還放不下就要再拆一行。
 */
export const BOOK = {
  title: '寫給工程師的提示工程',
  /** 封面上拆行的書名：一個字串一行，在詞與詞之間斷開（英文書照單字斷開） */
  titleLines: ['寫給工程師的', '提示工程'],
  subtitle: '把需求寫成 AI 做得出來、你也驗得了的任務',
  author: '林知行',
  /** 作者名字後面的字（「著」「譯」「編」） */
  authorRole: '著',
  edition: '2026 · 初版',
  /** 書封最上面的小字 */
  label: '讀書會選書',
  /** 封面右下角的提醒。換成真的書時把它改成空字串（封面左邊那行 ※ 也會跟著消失） */
  fictionNote: '虛構範例',
} as const;

export interface Concept {
  /** 概念的名字：第 4 頁表格第一欄、第 5 頁關係圖的方塊。容量：6 個字以內 */
  name: string;
  /** 名字上面的小字（原文或英文）。容量：14 個英文字母以內 */
  en: string;
  /** 出自第幾章（名字上面的小字）；寫 0 就只顯示 en */
  chapter: number;
  /** 這個概念的顏色：表格的名字、關係圖的方塊與從它出發的箭頭 */
  accent: Accent;
  /** 第 4 頁：一句話定義。容量：20 個字以內 */
  definition: string;
  /** 第 4 頁：書中的例子。指令、檔名寫成 { text: 'npm test 全部通過', mono: true } 用等寬字。容量：24 個字以內 */
  example: string | TableCell;
  /** 第 5 頁：方塊裡、名字底下的小字。容量：10 個字以內 */
  gist: string;
  /**
   * 第 5 頁：從這個概念指向「下一個概念」的箭頭上的字。最後一個概念的箭頭指回第一個，畫成虛線（回頭檢查）。
   * 空字串就不畫這條箭頭（例如概念之間是一條線、不繞回來時，最後一個留空）。容量：10 個字以內
   */
  next: string;
}

/**
 * 這本書的核心概念：第 4 頁的表格（一個概念一列）與第 5 頁的關係圖（一個概念一個方塊）都由這個陣列產生。
 * 幾個概念就寫幾筆，順序就是表格的順序、也是關係圖上繞一圈的順序（左上開始，順時針）。
 * 改名、增減、調順序都只改這裡，不用動 slides.ts、diagrams.tsx。
 * 容量：3～6 個（關係圖照數量排：3 個上 2 下 1、4 個上 2 下 2、5 個上 3 下 2、6 個上 3 下 3）；
 * 顏色一個概念一種，不要重複：acid、teal、coral、blue、violet、amber、lime、sky 挑。
 */
export const CONCEPTS: Concept[] = [
  {
    name: '目標',
    en: 'GOAL',
    chapter: 2,
    accent: 'acid',
    definition: '做完之後，什麼地方會不一樣',
    example: '登入失敗時，畫面顯示中文錯誤訊息',
    gist: '做完是什麼樣子',
    next: '照方向挑材料',
  },
  {
    name: '上下文',
    en: 'CONTEXT',
    chapter: 3,
    accent: 'teal',
    definition: 'AI 動手前必須知道、自己卻看不到的事',
    example: '表單用 React Hook Form，文案放在 zh-TW.json',
    gist: '它需要知道的事',
    next: '在範圍裡動手',
  },
  {
    name: '限制',
    en: 'CONSTRAINT',
    chapter: 4,
    accent: 'coral',
    definition: '這一輪不能碰、不能用、不能超過的範圍',
    example: '不要改 API，不要新增套件',
    gist: '不能越過的線',
    next: '交出結果',
  },
  {
    name: '驗收',
    en: 'ACCEPTANCE',
    chapter: 4,
    accent: 'blue',
    definition: '怎樣算完成，最好是一個跑得動的檢查',
    example: { text: 'npm test 全部通過', mono: true },
    gist: '怎樣算完成',
    next: '對照目標，再來一輪',
  },
];

/* ── 目錄：status 決定第 2 頁目錄上的標記 ───────────────────
   today 的章節會自動列進第 2 頁的條列、算出「今天讀幾章」與封面的範圍；
   done 的最後一章是第 2 頁的「回顧」、next 是第 9 頁的「下次範圍」、
   later 的第一章是第 9 頁的「認領導讀」。 */

export type ChapterStatus = 'done' | 'today' | 'next' | 'later';

export interface Chapter {
  no: number;
  title: string;
  /** 起始頁碼。還沒查到寫 0：畫面不顯示，記得列進待補清單 */
  page: number;
  status: ChapterStatus;
  /** 今天讀的章節才需要：第 2 頁條列的補充說明 */
  summary?: string;
  /**
   * 今天讀的章節才需要：條列卡片與目錄的顏色。
   * 跟這一章講的概念（CONCEPTS）用同一個顏色，顏色才有意思。
   */
  accent?: Accent;
}

/**
 * 全書目錄（第 2 頁右邊）。
 * 容量：最多 8 章（圖會等比縮小，6 章以內字最大）；title 14 個字以內。
 * today 最多 3 章（加上回顧共 4 張條列卡），summary 24 個字以內。
 * 全書超過 8 章：只列跟今天有關的前後幾章（上次讀的、今天的、下次的，再加一兩章），
 *   no 照原書的章號寫，並把 TOC_TEXT 的 count 改成全書章數。
 */
export const CHAPTERS: Chapter[] = [
  { no: 1, title: '為什麼工程師要學寫提示詞', page: 1, status: 'done' },
  {
    no: 2,
    title: '先寫目標，再寫做法',
    page: 39,
    status: 'today',
    summary: '一句話說出做完是什麼樣子，AI 才知道往哪裡走',
    accent: 'acid', // 目標
  },
  {
    no: 3,
    title: '上下文是你的責任',
    page: 75,
    status: 'today',
    summary: 'AI 看不到你的專案和慣例，沒寫下來就等於不存在',
    accent: 'teal', // 上下文
  },
  {
    no: 4,
    title: '限制與驗收',
    page: 111,
    status: 'today',
    summary: '先說好不能碰什麼、怎樣算完成，再請它動手',
    accent: 'blue', // 驗收
  },
  { no: 5, title: '把大任務切小', page: 147, status: 'next' },
  { no: 6, title: '和 Agent 一起工作', page: 181, status: 'later' },
];

/** 今天導讀的章節 */
export const TODAY_CHAPTERS = CHAPTERS.filter((c) => c.status === 'today');
/** 上次讀到的最後一章（第 2 頁的回顧）；第一次聚會沒有就是 undefined */
export const LAST_DONE = CHAPTERS.filter((c) => c.status === 'done').at(-1);
/** 下次要讀的章節（第 9 頁） */
export const NEXT_CHAPTER = CHAPTERS.find((c) => c.status === 'next');
/** 還沒有人認領的第一章（第 9 頁） */
export const OPEN_CHAPTER = CHAPTERS.find((c) => c.status === 'later');

/** 「第 2–4 章」這種範圍字串 */
function rangeOf(chapters: readonly Chapter[]) {
  const first = chapters[0];
  const last = chapters.at(-1);
  if (!first || !last) return '';
  return first.no === last.no ? `第 ${first.no} 章` : `第 ${first.no}–${last.no} 章`;
}

/** 這次聚會（第 1 頁）。容量：topic 14 個字以內；guide 14 個字、place 8 個字以內 */
const session = {
  /** 第幾次聚會（封面的 kicker） */
  no: 3,
  /** 這次聚會的主題：封面的大標題（書名留在右邊的書封上，不重複），14 個字以內 */
  topic: '交辦給 AI 之前，先寫好四段',
  /** 導讀人、日期、地點：封面底部的署名行 */
  guide: '第一組・陳小華',
  date: '2026.12.03（四）',
  place: '線上',
};

export const SESSION = {
  ...session,
  /** 今天的範圍：從 CHAPTERS 的 today 自動算出來 */
  range: rangeOf(TODAY_CHAPTERS),
  /** 封面底部的署名行（導讀人・日期・地點）。容量：40 個字以內 */
  byline: `導讀 ${session.guide} · ${session.date} · ${session.place}`,
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 2 頁〈今天的範圍〉右邊的全書目錄（TocDiagram）
 * ════════════════════════════════════════════════════════════ */

export const TOC_TEXT = {
  /** 整張圖的說明（給螢幕閱讀器） */
  title: '全書目錄，今天導讀的章節有標記',
  heading: '全書目錄',
  /**
   * 右上角的章數。CHAPTERS 列的是全書時照算；只列一部分章節時改成全書章數，
   * 例如 '全書 22 章'（heading 也可以寫成「目錄（節選）」）。容量：8 個字以內
   */
  count: `共 ${CHAPTERS.length} 章`,
  /** 每一章底下的狀態字（today 用該章的強調色，其他用固定色） */
  status: {
    done: '✓ 上次讀過',
    today: '今天導讀',
    next: '下次聚會',
    later: '之後再讀',
  } satisfies Record<ChapterStatus, string>,
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 3 頁〈書中金句〉（QuoteCarousel）
 * ════════════════════════════════════════════════════════════ */

export interface Quote {
  text: string;
  mark: string;
  /** 出處的章節。沒有頁碼時，右邊卡片的標頭改顯示它。容量：16 個字以內 */
  chapter: string;
  /** 頁碼。還沒查到寫 0：畫面不顯示，記得列進待補清單 */
  page: number;
  /** 導讀者的話：為什麼劃這一句 */
  note: string;
}

/**
 * mark 是要畫螢光筆的那一段，必須是 text 裡一字不差的原文。
 * 金句是大字，\n 是指定的換行位置：放在句讀之間，詞才不會被拆成兩行。
 * 容量：最多 4 句；text 最多 3 行、每行 18 個字以內；mark 14 個字以內（右邊卡片一行放得下）；
 * note 40 個字以內（兩行）。
 * 英文原文：每行約 34 個字母（含空格，64px 襯線粗體；實測一般句子 38 個剛好放滿），一樣最多 3 行，
 *   \n 放在片語之間；mark 約 30 個字母以內；QUOTE_TEXT 的 open、close 改成 “ ”。
 */
export const QUOTES: Quote[] = [
  {
    text: '提示詞不是許願，是交辦。\n你說不出做完的樣子，AI 也做不出來。',
    mark: '說不出做完的樣子',
    chapter: '第 2 章〈先寫目標，再寫做法〉',
    page: 52,
    note: '回想上一次交辦給 AI 的事：你當時說得出「做完」是什麼樣子嗎？',
  },
  {
    text: 'AI 看不到你的螢幕，也猜不到你的習慣。\n沒寫下來的，就不存在。',
    mark: '沒寫下來的，就不存在',
    chapter: '第 3 章〈上下文是你的責任〉',
    page: 88,
    note: '作者把上下文比喻成新同事報到第一天：你會先交給他哪幾份文件？',
  },
  {
    text: '先說好怎樣算完成，再請它動手。\n驗收寫在前面，返工就會變少。',
    mark: '先說好怎樣算完成',
    chapter: '第 4 章〈限制與驗收〉',
    page: 127,
    note: '驗收最好是一個跑得動的檢查，例如 npm test，而不是「看起來沒問題」。',
  },
];

export const QUOTE_TEXT = {
  /** 左邊大卡的名稱（給螢幕閱讀器）、下方筆記前面的標籤 */
  label: '金句',
  noteTag: '導讀者筆記',
  /** 右邊清單的小標、這一組按鈕的名稱 */
  listTitle: `這次劃線的 ${QUOTES.length} 句`,
  listLabel: '選擇金句',
  /** 右下角的切換鈕 */
  prev: '‹ 上一句',
  next: '下一句 ›',
  /** 金句前後的引號。英文原文改成 “ ”（開頭的引號會懸掛在左邊界外，換成哪一種都對齊） */
  open: '「',
  close: '」',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 5 頁〈概念之間的關係〉（ConceptMapDiagram）
 * 方塊與箭頭都由 CONCEPTS 產生：名字、gist、顏色、next（箭頭上的字）都寫在每個概念裡。
 * 這裡只有圈在正中間的那一塊。
 * ════════════════════════════════════════════════════════════ */

/** 「目標到上下文：照方向挑材料；…」：照 CONCEPTS 的 next 組出整張圖的說明 */
function describeMap(concepts: readonly Concept[]) {
  return concepts
    .map((concept, i) => {
      const to = concepts[(i + 1) % concepts.length];
      return concept.next && to !== concept ? `${concept.name}到${to.name}：${concept.next}` : '';
    })
    .filter(Boolean)
    .join('；');
}

export const CONCEPT_MAP = {
  /** 整張圖的說明（給螢幕閱讀器）：從 CONCEPTS 自動組出來 */
  title: describeMap(CONCEPTS),
  /**
   * 圈在正中間的那一塊：這一圈概念繞著什麼轉（書的核心問題、一個流程的主體）。
   * name 改成空字串就不畫。容量：name 9 個字、sub 10 個字以內
   */
  center: { name: 'AI 的這一輪工作', sub: '讀檔、修改、回報' },
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 7 頁〈少了一段會怎樣〉（PromptCheck）
 * 一則照書上四段寫的提示詞；每一段關掉時，右邊改顯示 missing。
 * 這一頁是這本虛構書（提示工程）專用的，換一本書通常整頁刪掉（刪法見 slides.ts 最上面）。
 * 段落的名字與顏色寫在這裡，不跟 CONCEPTS 連動：改 CONCEPTS 不會影響這一頁。
 * ════════════════════════════════════════════════════════════ */

export interface PromptPart {
  /** 開關上的名字。容量：4 個字以內（開關最窄） */
  name: string;
  accent: Accent;
  /** 提示詞裡的這一段 */
  text: string;
  /** 有寫這一段時，AI 會怎麼做 */
  kept: string;
  /** 少了這一段時，AI 只好怎麼猜 */
  missing: string;
}

/**
 * 容量：3～5 段（一段一列）；name 4 個字、text 40 個字以內、kept 與 missing 26 個字以內。
 */
export const PROMPT_PARTS: PromptPart[] = [
  {
    name: '目標',
    accent: 'acid',
    text: '登入失敗時，在表單上方顯示中文錯誤訊息。',
    kept: '知道做完是什麼樣子',
    missing: '只好猜「弄好一點」是什麼，可能改個顏色就交差',
  },
  {
    name: '上下文',
    accent: 'teal',
    text: '表單在 LoginForm.tsx，用 React Hook Form；文案放 zh-TW.json。',
    kept: '直接改對的檔案，沿用現有寫法',
    missing: '在專案裡到處翻找，可能另外寫一套驗證',
  },
  {
    name: '限制',
    accent: 'coral',
    text: '不要修改 API，不要新增任何套件。',
    kept: '改動範圍守在前端的表單裡',
    missing: '可能順手改了 API，或裝一個新套件',
  },
  {
    name: '驗收',
    accent: 'blue',
    text: 'npm test 全部通過，附上錯誤畫面的截圖。',
    kept: '知道何時停，也拿得出證據',
    missing: '不知道何時算完成，你得自己從頭檢查',
  },
];

export const CHECK_TEXT = {
  /** 三欄的小標 */
  columns: ['按一下開關', '提示詞裡寫了什麼', 'AI 會怎麼做'],
  /** 開關上名字下面的小字 */
  on: '有寫，按一下關掉',
  off: '沒寫，按一下補回',
  /** 關掉的那一段，中間那一格的字 */
  empty: '（這一段沒寫）',
  /** 最下面的結論（name＝少了的那一段、count＝少了幾段）。容量：20 個字以內 */
  verdict: {
    all: '四段都在：可以交辦了',
    one: (name: string) => `少了${name}：這段 AI 只能猜`,
    some: (count: number) => `少了 ${count} 段：大半要靠 AI 猜`,
    none: '一段都沒寫：只能全靠 AI 猜',
  },
  /** 有段落關掉時才出現的按鈕 */
  reset: '四段全部打開',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 8 頁〈討論題〉（DiscussionDeck）
 * ════════════════════════════════════════════════════════════ */

export interface Question {
  chapter: string;
  /** 題目是大字，用 \n 指定換行位置 */
  text: string;
  /** 延伸提示：討論卡住時再打開 */
  hints: string[];
}

/**
 * 一次揭曉一題，一題一欄。
 * 容量：2～3 題；text 最多 3 行、每行 15 個字以內；hints 最多 2 點、每點 28 個字以內。
 */
export const QUESTIONS: Question[] = [
  {
    chapter: '第 2 章',
    text: '最近一次交辦給 AI 的事，\n你說得出「做完」是什麼樣子嗎？',
    hints: [
      '試著用一句話寫出做完之後，畫面或行為有什麼改變',
      '說不出來時，問題可能不在 AI，而是需求還沒想清楚',
    ],
  },
  {
    chapter: '第 3 章',
    text: '你的專案裡，\n有哪些慣例是 AI 最常猜錯的？',
    hints: [
      '命名、資料夾結構、錯誤處理的寫法都算',
      '把它們寫進 CLAUDE.md，之後就不必每次重講',
    ],
  },
  {
    chapter: '第 4 章',
    text: '驗收一定要寫成能執行的檢查嗎？\n哪些只能靠人看？',
    hints: [
      '想想樣式、文案語氣這類測不出來的東西',
      '就算只能靠人看，也可以先列出要看的三個地方',
    ],
  },
];

export const DISCUSS_TEXT = {
  /** 左上角的進行方式。容量：26 個字以內 */
  intro: '每題約 10 分鐘，先各自想一分鐘再開口',
  /** 右上角的進度、動過之後才出現的按鈕 */
  progress: (shown: number, total: number) => `已揭曉 ${shown} / ${total}`,
  reset: '收回重來',
  /** 還沒翻開的卡背：題號、揭曉鈕、還輪不到時的說明、給螢幕閱讀器的名稱 */
  number: (n: number) => `第 ${n} 題`,
  reveal: (n: number) => `揭曉第 ${n} 題`,
  wait: '前一題討論完再翻開',
  hidden: (n: number) => `第 ${n} 題，還沒揭曉`,
  /** 翻開之後：提示框的標題、還沒打開時的占位字、開關鈕 */
  hintTitle: '延伸提示',
  hintEmpty: '討論卡住時，再打開延伸提示',
  hintOpen: '延伸提示',
  hintClose: '收起提示',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 9 頁〈結論與下次預告〉右邊的資訊卡（NextMeeting）
 * ════════════════════════════════════════════════════════════ */

/** 「第 5 章〈把大任務切小〉，p.147 起」：還沒查到頁碼（0）時不接後半段 */
function nextRange(chapter: Chapter | undefined) {
  if (!chapter) return '待定';
  const page = pageLabel(chapter.page);
  return `第 ${chapter.no} 章〈${chapter.title}〉${page ? `，${page} 起` : ''}`;
}

/** 容量：rows 最多 4 列、每列 value 22 個字以內；bring 20 個字以內 */
export const NEXT_SESSION = {
  /** 卡片最上面的小標（也是給螢幕閱讀器的名稱） */
  title: '下次聚會',
  /** 大字的日期 */
  date: '12.17',
  weekday: '週四',
  time: '20:00–21:30',
  rows: [
    // 範圍從 CHAPTERS 的 next 讀：改目錄就好，這裡不必跟著改
    { label: '範圍', value: nextRange(NEXT_CHAPTER) },
    { label: '導讀', value: '第二組' },
    { label: '地點', value: '線上，連結會貼在群組' },
  ],
  /** 唯一的回家作業（前面接 bringLabel）；空字串就不顯示 */
  bringLabel: '記得：',
  bring: '帶一則改寫前後的提示詞',
} as const;
