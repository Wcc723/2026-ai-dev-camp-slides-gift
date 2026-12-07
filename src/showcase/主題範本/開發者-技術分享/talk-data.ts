/**
 * 〈Lightning Talk：用 Claude Code 寫一個 CLI〉畫面上的字、數字與程式碼。
 *
 * 換成你自己的分享：這個檔 + slides.ts 就是全部要改的地方。
 *   - slides.ts     每一頁的頁首（title）、導言（description）、封面、條列、第 3 頁的程式碼
 *   - 這個檔        互動頁與圖解裡的每一個字：標題、標籤、按鈕、單位、圖例、說明句、SVG 裡的字
 *   demos.tsx、diagrams.tsx 只負責「怎麼畫」，裡面沒有任何會顯示在畫面上的字，換題材不用動。
 *
 * 依頁分組（頁碼是範本原本的順序）：
 *   共用                     TALK、NOTES、KEEP_WORDS、CODE_LANGUAGE
 *   第 2 頁〈問題〉           CHORES、COST_TEXT
 *   第 4 頁〈現場 Demo〉      REPORT、COMMANDS、TERMINAL_TEXT
 *   第 5 頁〈我和 AI 的分工〉 CLI_TS、SPEC_PIECES、SPEC_TEXT
 *   第 6 頁〈架構〉           STAGES、NETWORK_STAGE、PURE_STAGE、PIPELINE_TEXT
 *   第 7 頁〈核心程式碼〉     SUMMARIZE_TS、PROMISE_ALL_LINES、CODE_TOUR、CODE_TOUR_START、TOUR_TEXT
 *   第 8 頁〈效能〉           STAGES 的秒數、PERF、PERF_TEXT（合計、橫軸、百分比都自動算）
 *   第 9 頁〈收穫與 Q&A〉     TAKEAWAYS、TAKEAWAYS_TITLE、QA
 *   刪掉某一頁時，這裡對應的常數可以留著不管（沒用到不會出錯），也可以一起刪。
 *
 * 容量：每一組常數上面都寫了「最多幾項、每項幾個字」，那是五套主題都實際塞滿、
 *   跑過溢出與對比稽核（包括點完每一顆按鈕之後）的上限。超過就拆成兩頁，或把字改短。
 *
 * ⚠ 範例內容全部是虛構的（notes-cli 這個工具、23 則筆記、5.7 秒），換成你的真實數字時，
 *   沒有實際量過的數字請保留「示意」字樣（COST_TEXT.tag、PERF_TEXT.tag、SPEC_TEXT.footerNote）。
 *
 * ⚠ 行號是寫死的，改程式碼時要一起改：
 *   - 改了 CLI_TS 的行數 → SPEC_PIECES[0] 的 startLine 與 owners 行號
 *   - 改了 SUMMARIZE_TS 的行數 → CODE_TOUR 每一段的 lines、PROMISE_ALL_LINES
 */
import type { TermKind, Tone } from '../../../components/demo-kit';
import type { CodeLanguage } from '../../../types/slide';

/* ════════════════════════════════════════════════════════════
 * 共用
 * ════════════════════════════════════════════════════════════ */

export const TALK = {
  /** 工具名稱：終端機、規格、圖解都用它 */
  tool: 'notes-cli',
  /** 這場分享的主張：封面第一行，一句話 */
  claim: '先寫 --help 當規格，Claude Code 才寫得對。',
  /** 一句話說明工具在做什麼（封面第二行） */
  pitch: '一行指令，把每天的開發筆記整理成週報。',
  /** 封面底部的署名行、最後一頁的講者卡 */
  speaker: '你的名字',
  /** 帳號（GitHub、社群）。沒有就留空字串：講者卡與署名行都不顯示這一段 */
  handle: '@your-handle',
  event: '團隊技術分享',
  date: '2026.12',
  /**
   * 程式碼放哪裡（最後一頁大字顯示、可以一鍵複製）。
   * 聽眾要抄下來，越短越好：網址很長時換成短網址。容量：一行約 34 個英數字，最多兩行（68 個）。
   * 沒有公開的網址就留空字串：最後一頁的網址那一塊（小標、網址、複製鈕）整塊不顯示。
   */
  repo: 'github.com/your-name/notes-cli',
  /** 示範用的週次與日期區間（第 4 頁的檔名與週報標題） */
  week: '2026-W49',
  range: '11/30～12/04',
} as const;

/** 這週的筆記：終端機、分組、效能頁說的都是這一組數字 */
export const NOTES = {
  /** notes/ 底下幾個檔（一天一個） */
  files: 5,
  /** 一共幾則筆記 */
  total: 23,
  /** 同一件事連寫好幾天會合併，合併之後剩幾件（＝ REPORT 三組的 count 加起來） */
  merged: 14,
} as const;

/**
 * 換行時不要從中間斷開的詞（指令、選項、檔名）。
 * 一般的英文單字、駝峰命名已經會自動保持完整，這裡只放帶符號的，例如 --since、[x]、.md。
 */
export const KEEP_WORDS: readonly string[] = [
  '--since',
  '--dry-run',
  '--help',
  '[ ]',
  '[x]',
  '[!]',
  'README',
  '.md',
];

/**
 * 第 5、7、8 頁自己畫的程式碼用哪一種語法上色。
 * 可以填 'typescript' 'javascript' 'tsx' 'python' 'json' 'bash'…（見 src/types/slide.ts 的 CodeLanguage）。
 */
export const CODE_LANGUAGE: CodeLanguage = 'typescript';

/* ════════════════════════════════════════════════════════════
 * 第 2 頁〈問題〉：右邊的時間卡（CostCard）
 * ════════════════════════════════════════════════════════════ */

/**
 * 卡片下方的步驟清單，分鐘數加起來就是大數字。
 * 容量：最多 6 項，每項名稱 14 個字以內。
 */
export const CHORES: readonly { name: string; minutes: number }[] = [
  { name: `打開 ${NOTES.files} 個檔案`, minutes: 6 },
  { name: '挑重點、合併重複', minutes: 14 },
  { name: '改成週報格式', minutes: 8 },
  { name: '寫摘要', minutes: 12 },
];

const choreMinutes = CHORES.reduce((sum, c) => sum + c.minutes, 0);

/** 第 2 頁〈問題〉時間卡上的字。容量：title 14 個字、sub 14 個字以內 */
export const COST_TEXT = {
  /** 卡片左上角的小標（也是給螢幕閱讀器的名稱） */
  title: '每週五下午，整理週報要花',
  /** 右上角的標籤；換成量過的真實數字時改成空字串就不顯示 */
  tag: '示意數字',
  /** 大數字與單位（大數字＝ CHORES 的分鐘數加總，自動算） */
  total: choreMinutes,
  unit: '分鐘',
  /** 大數字下面那一句（一年 52 週換算成小時） */
  sub: `一年下來大約 ${Math.round((choreMinutes * 52) / 60)} 小時`,
  /** 清單每一項的單位 */
  itemUnit: '分',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 4 頁〈現場 Demo〉：終端機 + 產出的檔案（TerminalDemo）
 * ════════════════════════════════════════════════════════════ */

export interface ReportSection {
  name: string;
  count: number;
  tone: Tone;
  summary: string;
}

/**
 * 右邊預覽「寫出來的檔案」：一組一張卡，--dry-run 也會把它印在終端機。
 * 容量：最多 3 組，每組 summary 34 個字以內（兩行）。
 */
export const REPORT: readonly ReportSection[] = [
  {
    name: '完成',
    count: 9,
    tone: 'teal',
    summary: '登入頁表單驗證上線，錯誤訊息改成中文；notes-cli 支援 --since。',
  },
  {
    name: '進行中',
    count: 4,
    tone: 'amber',
    summary: '設定頁改版做到一半，等後端把 API 欄位定案。',
  },
  {
    name: '卡住',
    count: 1,
    tone: 'coral',
    summary: '部署流程卡在 staging 權限，已經找 DevOps 申請。',
  },
];

const reportTotal = REPORT.reduce((sum, s) => sum + s.count, 0);

export interface TermOut {
  kind: TermKind;
  text: string;
  /** 這一行出現前要等多久（毫秒）。呼叫 AI 那一行刻意停久一點 */
  wait: number;
  strong?: boolean;
}

export type CommandId = 'week' | 'dry' | 'help';

export interface DemoCommand {
  id: CommandId;
  /** 膠囊上的字（前面的程式名稱 TERMINAL_TEXT.program 由畫面補上） */
  label: string;
  /** 終端機逐字打出來的完整指令 */
  command: string;
  output: readonly TermOut[];
  /** 跑完會不會寫出檔案（決定右邊預覽顯示什麼） */
  writes: boolean;
  /** 不寫檔時，右邊預覽的說明 */
  idleNote: string;
}

const progress: TermOut[] = [
  { kind: 'dim', text: `讀取 notes/ 底下 ${NOTES.files} 個檔案`, wait: 320 },
  {
    kind: 'out',
    text: `找到 ${NOTES.total} 則筆記（${TALK.range}），合併成 ${NOTES.merged} 件事`,
    wait: 300,
  },
  // 第 8 頁效能改寫的伏筆：這一行用一般亮度加粗，不要跟 dim 的進度訊息混在一起
  { kind: 'out', text: '呼叫 Claude 摘要：3 組同時送出…', wait: 320, strong: true },
  { kind: 'ok', text: '摘要完成（5.1 秒）', wait: 900 },
];

const printedReport: TermOut[] = [
  { kind: 'out', text: '', wait: 120 },
  { kind: 'out', text: `# ${TALK.week} 週報`, wait: 120, strong: true },
  ...REPORT.flatMap((section): TermOut[] => [
    { kind: 'out', text: `## ${section.name}（${section.count}）`, wait: 120, strong: true },
    { kind: 'out', text: section.summary, wait: 120 },
  ]),
  { kind: 'out', text: '', wait: 120 },
];

/**
 * 上排膠囊的指令，點一顆就在終端機逐字打出、逐行輸出。
 * 容量：最多 4 個指令（膠囊字 14 個英數字以內）；每個指令的 output 最多 15 行、
 * 每行 44 個字以內（中文算一個字，英數算半個）；idleNote 40 個字以內。超過時終端機會被裁掉。
 */
export const COMMANDS: readonly DemoCommand[] = [
  {
    id: 'week',
    label: 'week',
    command: `${TALK.tool} week`,
    output: [
      ...progress,
      { kind: 'ok', text: `寫出 reports/${TALK.week}.md`, wait: 360 },
      { kind: 'dim', text: '提示：加上 --dry-run 只印出來、不寫檔', wait: 300 },
    ],
    writes: true,
    idleNote: '',
  },
  {
    id: 'dry',
    label: 'week --dry-run',
    command: `${TALK.tool} week --dry-run`,
    output: [
      ...progress,
      ...printedReport,
      { kind: 'dim', text: '--dry-run：只印在終端機，沒有寫檔', wait: 200 },
    ],
    writes: false,
    idleNote: '--dry-run 只把週報印在終端機，不會寫出檔案。',
  },
  {
    id: 'help',
    label: '--help',
    command: `${TALK.tool} --help`,
    /*
     * 左欄只放英數字，空白對齊才不會被中文字寬打亂
     * （等寬字型裡中文字是兩格寬，但每套主題的中文備援字型不一定剛好兩格）。
     */
    output: [
      { kind: 'out', text: `${TALK.tool}：把每天的開發筆記整理成週報`, wait: 200, strong: true },
      { kind: 'out', text: '', wait: 60 },
      { kind: 'dim', text: '用法', wait: 60 },
      { kind: 'out', text: `  ${TALK.tool} add "<text>"    新增一則今天的筆記`, wait: 60 },
      { kind: 'out', text: `  ${TALK.tool} week [options]  整理這週的筆記`, wait: 60 },
      { kind: 'out', text: '', wait: 60 },
      { kind: 'dim', text: '選項', wait: 60 },
      { kind: 'out', text: '  --since <date>   從哪一天開始算，預設本週一', wait: 60 },
      { kind: 'out', text: '  --dry-run        只印在終端機，不寫檔', wait: 60 },
      { kind: 'out', text: '  --out <dir>      週報放哪裡，預設 reports/', wait: 60 },
      { kind: 'out', text: '  -h, --help       顯示這段說明', wait: 60 },
    ],
    writes: false,
    idleNote: '--help 只顯示說明，不會讀筆記，也不會寫檔。',
  },
];

/** 第 4 頁〈現場 Demo〉畫面上固定的字 */
export const TERMINAL_TEXT = {
  /** 指令膠囊左邊的程式名稱（前面的 $ 由畫面補上） */
  program: TALK.tool,
  /** 這一排膠囊的名稱（給螢幕閱讀器） */
  pickLabel: '選一個指令',
  /** 右上角的說明；空字串就不顯示。容量：4 個指令時 16 個字以內 */
  note: '示意畫面：筆記與輸出都是虛構的',
  /** 左邊終端機視窗的標題、名稱、重播鈕 */
  termTitle: `~/${TALK.tool}`,
  termLabel: '終端機',
  replay: '重播',
  /** 右邊預覽視窗：檔名、名稱、右上角的狀態 */
  fileName: `reports/${TALK.week}.md`,
  fileLabel: '產出的週報',
  fileState: { written: '已寫出', running: '產生中', none: '沒有寫檔' },
  /** 指令還沒跑完時，預覽區的那一句 */
  waiting: '等指令跑完…',
  /** 這個指令不寫檔時的標題（下面接 COMMANDS 的 idleNote） */
  noFile: '這次沒有寫出檔案',
  /** 寫出來的檔案：標題、標題下的一行、每組數量的單位。容量：docMeta 32 個字以內 */
  docTitle: `${TALK.week} 週報`,
  docMeta: `${TALK.range} · ${reportTotal} 件事 · 由 ${TALK.tool} 產生`,
  countUnit: '件',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 5 頁〈我和 AI 的分工〉：規格 ↔ 程式（SpecMapDemo）
 * ════════════════════════════════════════════════════════════ */

/**
 * src/cli.ts：只負責讀參數、分派指令。
 * 選項跟第 3 頁的 help.ts、第 4 頁的 --help 輸出一一對得上（parseArgs 預設 strict，
 * 沒宣告的選項會直接丟錯，所以 --out 與 -h, --help 都要寫進來）。
 */
export const CLI_TS = `import { parseArgs } from 'node:util';
import { addNote, runWeek, printHelp } from './commands';

// 只用 Node 內建的 parseArgs，不裝任何套件
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    since: { type: 'string' }, 'dry-run': { type: 'boolean' },
    out: { type: 'string' }, help: { type: 'boolean', short: 'h' },
  },
});

if (values.help) { printHelp(); process.exit(0); }

switch (positionals[0]) {
  case 'add': await addNote(positionals.slice(1).join(' ')); break;
  case 'week': await runWeek(values); break;
  default: printHelp(); process.exitCode = 1;
}`;

/** 從第 from 行（1 起算）節錄到第 to 行（含），沒給 to 就到最後 */
function excerpt(code: string, from: number, to?: number) {
  return code
    .split('\n')
    .slice(from - 1, to)
    .join('\n');
}

/** 拿掉每一行共同的縮排（節錄出來單獨顯示時用） */
function dedent(code: string) {
  const lines = code.split('\n');
  const indent = Math.min(
    ...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length),
  );
  return lines.map((l) => l.slice(indent)).join('\n');
}

/** 一行程式碼是誰的主意：spec＝照我的規格寫、ai＝AI 自己補的 */
export type LineOwner = 'spec' | 'ai';

export interface AiAddition {
  /** ok＝補得好、ask＝它替你做了決定，要你確認（字在 SPEC_TEXT.addedWord） */
  kind: 'ok' | 'ask';
  text: string;
}

export interface SpecPiece {
  id: string;
  /** 規格原文（左邊那一段） */
  spec: string;
  /** AI 寫在哪個檔案 */
  file: string;
  code: string;
  /** 節錄時第一行的行號，預設 1 */
  startLine?: number;
  /** 行號 → 這行是照規格寫的，還是 AI 自己補的 */
  owners: Readonly<Record<number, LineOwner>>;
  added: readonly AiAddition[];
}

/**
 * 左邊的規格（點一段，右邊換成對應的程式）。
 * 容量：最多 4 段，每段 spec 36 個字以內（兩行）；
 * 每段的 code 最多 14 行、每行 64 個英數字以內；added 最多 2 項，每項 30 個字以內。
 */
export const SPEC_PIECES: readonly SpecPiece[] = [
  {
    id: 'commands',
    spec: '只有兩個指令：add 記一筆、week 出週報；四個選項照 --help 寫。',
    file: 'src/cli.ts',
    code: excerpt(CLI_TS, 5),
    startLine: 5,
    owners: { 8: 'spec', 9: 'spec', 13: 'spec', 16: 'spec', 17: 'spec', 18: 'ai' },
    added: [{ kind: 'ok', text: '打錯指令就印出說明，結束碼設成 1，腳本才知道失敗' }],
  },
  {
    id: 'files',
    spec: '筆記一天一個檔（notes/2026-12-01.md），一行就是一則。',
    file: 'src/notes.ts',
    code: `export async function readNotes(since: string) {
  const days = (await readdir('notes'))
    .filter((f) => /^\\d{4}-\\d{2}-\\d{2}\\.md$/.test(f))
    .filter((f) => f.slice(0, 10) >= since);
  const notes: Note[] = [];
  for (const day of days) {
    const text = await readFile(\`notes/\${day}\`, 'utf8');
    for (const line of text.split('\\n')) {
      if (!line.trim()) continue;
      notes.push(parseLine(day, line));
    }
  }
  return notes;
}`,
    owners: { 2: 'spec', 3: 'ai', 7: 'spec', 8: 'spec', 9: 'ai' },
    added: [
      { kind: 'ok', text: '只讀檔名是日期的 .md，README 不會被當成筆記' },
      { kind: 'ok', text: '空白行直接跳過' },
    ],
  },
  {
    id: 'groups',
    spec: '週報分三組：完成、進行中、卡住，看每一行開頭的 [x]、[ ]、[!]。',
    file: 'src/group.ts',
    code: `const MARKS = { '[x]': '完成', '[ ]': '進行中', '[!]': '卡住' } as const;

export function groupByStatus(notes: Note[]): Groups {
  const groups: Groups = { 完成: [], 進行中: [], 卡住: [] };
  const seen = new Set<string>();
  for (const note of notes) {
    if (seen.has(note.text)) continue;
    seen.add(note.text);
    const group = MARKS[note.mark] ?? '進行中';
    groups[group].push(note);
  }
  return groups;
}`,
    owners: { 1: 'spec', 4: 'spec', 5: 'ai', 7: 'ai', 8: 'ai', 9: 'ai', 10: 'spec' },
    added: [
      {
        kind: 'ok',
        text: `同一件事連寫好幾天只留一則：${NOTES.total} 則變成 ${NOTES.merged} 件`,
      },
      { kind: 'ask', text: '沒有標記的筆記，它決定算「進行中」：這要你來決定' },
    ],
  },
  {
    id: 'prompt',
    spec: '摘要交給 Claude：一組一段，不超過 3 句，用繁體中文。',
    file: 'src/prompt.ts',
    code: `export function promptFor(status: string, notes: Note[]) {
  const list = notes.map((n) => \`- \${n.text}\`).join('\\n');
  return {
    role: 'user' as const,
    content: [
      \`以下是這週「\${status}」的開發筆記：\`,
      list,
      '整理成一段摘要，不超過 3 句，用繁體中文。',
      '只能寫筆記裡有的事，不要自己補。',
    ].join('\\n\\n'),
  };
}`,
    owners: { 6: 'spec', 8: 'spec', 9: 'ai' },
    added: [{ kind: 'ok', text: '多一句「不要自己補」，摘要才不會編出沒做的事' }],
  },
];

/** 第 5 頁〈我和 AI 的分工〉畫面上固定的字 */
export const SPEC_TEXT = {
  /** 左邊視窗：標題、右上角標籤、名稱、最上面的操作提示 */
  specFile: 'spec.md',
  specTag: '我寫的',
  specLabel: '我寫的規格',
  hint: '點一段規格，右邊會標出對應的程式',
  /** 左邊視窗底部的統計（檔案數、行數是示意）。容量：連同 footerNote 一行 28 個字以內 */
  footer: `規格 ${SPEC_PIECES.length} 段 → 程式 7 個檔案、164 行`,
  /** 統計後面的小字；換成真實數字時改成空字串 */
  footerNote: '（示意）',
  /** 右邊視窗：標題、名稱 */
  codeTitle: 'Claude Code 寫的程式',
  codeLabel: 'AI 寫的程式',
  /** 程式碼上方的圖例：實線＝照規格寫、虛線＝AI 自己補的 */
  legendSpec: '照我的規格寫的',
  legendAi: 'AI 自己補的：一定要看過',
  /** AI 補的那一行，行尾的標籤 */
  aiTag: 'AI 補的',
  /** 下方清單的小標，以及每一項前面圓章旁的字 */
  addedTitle: 'AI 自己補上的',
  addedWord: { ok: '補得好', ask: '要你決定' },
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 6 頁〈架構〉的五個步驟（PipelineDiagram），第 8 頁〈效能〉也用同一組
 * ════════════════════════════════════════════════════════════ */

export interface Stage {
  id: string;
  name: string;
  file: string;
  /** 交給下一步的資料（畫在箭頭上） */
  out: string;
  /** 改寫前／改寫後的秒數（第 8 頁，示意） */
  before: number;
  after: number;
}

/**
 * 容量：3～5 個步驟（第 6 頁會自動平均排開；第 8 頁一步一列）。
 * name 6 個字以內、file 16 個英數字以內、out 8 個英數字以內。
 */
export const STAGES: readonly Stage[] = [
  { id: 'parse', name: '解析參數', file: 'cli.ts', out: 'args', before: 0.1, after: 0.1 },
  { id: 'read', name: '讀筆記檔', file: 'notes.ts', out: 'Note[]', before: 0.3, after: 0.3 },
  { id: 'group', name: '分組', file: 'group.ts', out: 'Groups', before: 0.1, after: 0.1 },
  { id: 'ai', name: 'AI 摘要', file: 'summarize.ts', out: 'markdown', before: 36.8, after: 5.1 },
  { id: 'write', name: '寫出週報', file: 'report.ts', out: '', before: 0.1, after: 0.1 },
];

/** 唯一需要連網路的那一步（第 6 頁加框、第 8 頁畫成一段一段的請求） */
export const NETWORK_STAGE = 'ai';

/** 唯一的純函式（不碰檔案、不連網路，拿假資料就能測）。不想標就改成 '' */
export const PURE_STAGE = 'group';

const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? '';

/** 第 6 頁〈架構〉圖解裡的字 */
export const PIPELINE_TEXT = {
  /** 整張圖的說明（給螢幕閱讀器） */
  title: `${TALK.tool} week 的 ${STAGES.length} 個步驟：${STAGES.map((s) => s.name).join('、')}；只有${stageName(NETWORK_STAGE)}需要連網路，加 --dry-run 時改成印在終端機`,
  /** 連網路那一步上方的膠囊 */
  networkBadge: '要連網路',
  /** 純函式那一步下方的說明；空字串就不畫。容量：18 個字以內 */
  pureNote: `只有${stageName(PURE_STAGE)}是純函式：拿假資料就能測`,
  /**
   * 從連網路那一步往下分岔的虛線（--dry-run 不寫檔）。flag 改成空字串就整段不畫。
   * 容量：title 8 個字、note 10 個字以內
   */
  branch: { flag: '--dry-run', title: '印在終端機', note: '不寫檔，先看再說' },
  /** 最下面那一句結論；空字串就不畫。容量：60 個字以內 */
  conclusion: '一步一個檔案、一個函式：請 AI 改其中一步時，另外四步不會被動到。',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 7 頁〈核心程式碼〉：程式碼導覽（CodeTour）
 * ════════════════════════════════════════════════════════════ */

/**
 * src/summarize.ts：一組筆記送一次，三組同時送給 Claude。
 * 容量：最多 20 行、每行 60 個英數字以內（第 7 頁用 24px 大字顯示）；
 * PROMISE_ALL_LINES 標的那幾行最多 3 行、去掉縮排後每行 36 個英數字以內（第 8 頁右下角直接節錄）。
 */
export const SUMMARIZE_TS = `import Anthropic from '@anthropic-ai/sdk';
import { MODEL, promptFor, textOf } from './prompt';
import type { Entry, Groups } from './group';

const client = new Anthropic();

const ask = async ([status, notes]: Entry) => {
  const res = await client.messages.create({
    model: MODEL, max_tokens: 1024,
    messages: [promptFor(status, notes)],
  });
  return \`## \${status}（\${notes.length}）\\n\${textOf(res)}\`;
};

export async function summarize(groups: Groups) {
  const parts = await Promise.all(
    Object.entries(groups).map(ask),
  );
  return parts.join('\\n\\n');
}`;

/** summarize.ts 裡「三組同時送出」的那幾行：第 7 頁標出來、第 8 頁右下角直接節錄 */
export const PROMISE_ALL_LINES = [16, 18] as const;

export interface TourNote {
  /** 對應的行號範圍 [起, 迄]（含） */
  lines: readonly [number, number];
  /** 程式碼裡的關鍵字（等寬字顯示） */
  code: string;
  title: string;
  text: string;
}

/**
 * 右邊的說明，點一段就標出左邊對應的行。
 * 容量：最多 4 段；title 12 個字、text 24 個字以內。
 */
export const CODE_TOUR: readonly TourNote[] = [
  {
    lines: [7, 13],
    code: 'ask',
    title: '一組筆記送一次 API',
    text: `${NOTES.merged} 件事分成 3 組，只要呼叫 3 次`,
  },
  {
    lines: PROMISE_ALL_LINES,
    code: 'Promise.all',
    title: '三組同時送出',
    text: '不必等前一組回來，總時間只看最慢的那組',
  },
  {
    lines: [19, 19],
    code: 'join',
    title: '三段接起來就是週報',
    text: '每組一段「## 完成（9）」，不必再排版',
  },
];

/** 第 7 頁一開始標出哪一段（CODE_TOUR 的索引，0 起算）：這場分享的重點是 Promise.all */
export const CODE_TOUR_START = 1;

/** 第 7 頁〈核心程式碼〉畫面上固定的字 */
export const TOUR_TEXT = {
  /** 左邊視窗的檔名、右上角的語言名稱、給螢幕閱讀器的名稱 */
  file: 'src/summarize.ts',
  language: 'TypeScript',
  codeLabel: 'summarize.ts 的程式碼',
  /** 右邊說明上方的操作提示、這一組按鈕的名稱 */
  hint: '點一段說明，左邊標出對應的程式',
  groupLabel: '程式碼導覽',
  /** 每段說明上的行號 */
  lines: (from: number, to: number) => (from === to ? `第 ${from} 行` : `第 ${from}–${to} 行`),
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 8 頁〈效能〉：前後對照的長條圖（PerfDemo，示意數字）
 * ════════════════════════════════════════════════════════════ */

export type PerfVersion = 'before' | 'after';

/** 各步秒數加總（四捨五入到 0.1 秒）：合計一定等於各步加起來 */
function totalOf(version: PerfVersion) {
  return Math.round(STAGES.reduce((sum, s) => sum + s[version], 0) * 10) / 10;
}

const aiStage = STAGES.find((s) => s.id === NETWORK_STAGE);
const aiSeconds = (version: PerfVersion) => aiStage?.[version] ?? 0;

const beforeTotal = totalOf('before');
const afterTotal = totalOf('after');

/** 改寫前有幾 % 的時間在等 AI（第 8 頁的標籤、第 9 頁的收穫都用它） */
export const AI_SHARE_BEFORE = Math.round((aiSeconds('before') / beforeTotal) * 100);

/**
 * 改寫前／改寫後各一份。
 * 容量：after.requests 最多 3 條（同時送出，一條一列）；snippet 最多 3 行、每行 36 個英數字以內；
 * how 26 個字以內。
 */
export const PERF: Record<
  PerfVersion,
  {
    /** 上方切換鈕的字 */
    label: string;
    /** 合計秒數（自動算） */
    total: number;
    /** 大數字下面的標籤 */
    badge: string;
    calls: number;
    how: string;
    /** 連網路那一列：每一段是一次 API 呼叫的秒數。before 是一個接一個，after 是同時送出 */
    requests: readonly number[];
    /** 同時送出時，每一條請求的名稱（照 requests 的順序，每個 4 個字以內；不需要就給空陣列） */
    requestNames: readonly string[];
    /** 連網路那一列下方的說明 */
    requestsNote: string;
    /** 右下角「改了哪幾行」 */
    where: string;
    snippet: string;
  }
> = {
  before: {
    label: '改寫前',
    total: beforeTotal,
    badge: `${AI_SHARE_BEFORE}% 的時間在等 AI`,
    calls: NOTES.total,
    how: '每則筆記各送一次，一個等完才送下一個。',
    // 一則一次、平均分攤 AI 摘要那一步的秒數
    requests: Array.from({ length: NOTES.total }, () => aiSeconds('before') / NOTES.total),
    requestNames: [],
    requestsNote: `${NOTES.total} 次請求，一個等完才送下一個`,
    where: '改寫前的 summarize.ts',
    snippet: `for (const note of notes) {
  parts.push(await ask(note));
}`,
  },
  after: {
    label: '改寫後',
    total: afterTotal,
    badge: `快了 ${(beforeTotal / afterTotal).toFixed(1)} 倍`,
    calls: 3,
    how: '同一組的筆記一起送，三組同時送出。',
    // 同時送出：最慢的那一組（第一個）要等於 STAGES 裡 AI 摘要的 after
    requests: [aiSeconds('after'), 4.4, 3.6],
    requestNames: REPORT.map((s) => s.name),
    requestsNote: '3 次請求同時送出，只等最慢的那一次',
    where: `summarize.ts 第 ${PROMISE_ALL_LINES[0]}–${PROMISE_ALL_LINES[1]} 行`,
    snippet: dedent(excerpt(SUMMARIZE_TS, PROMISE_ALL_LINES[0], PROMISE_ALL_LINES[1])),
  },
};

/** 長條圖橫軸的最大值（秒）：改寫前的合計往上取整到 10 秒，秒數改大了長條也不會超出圖外 */
export const PERF_AXIS_MAX = Math.ceil(PERF.before.total / 10) * 10;

/** 橫軸刻度：每 10 秒一格 */
export const PERF_TICKS = Array.from(
  { length: PERF_AXIS_MAX / 10 + 1 },
  (_, i) => i * 10,
);

/** 第 8 頁〈效能〉畫面上固定的字 */
export const PERF_TEXT = {
  /** 切換鈕這一組的名稱（給螢幕閱讀器） */
  switchLabel: '版本',
  /** 切換鈕旁的標籤；換成量過的真實數字時改成空字串 */
  tag: '示意數字',
  /** 右上角的測量條件。容量：30 個字以內 */
  context: `同一份筆記（${NOTES.total} 則），各跑一次 ${TALK.tool} week`,
  /** 長條圖的小標、連網路那一列的標籤、最後一列的名稱 */
  chartTitle: '每一步花多少秒',
  networkTag: '連網路',
  totalLabel: '合計',
  /** 秒數的單位（長條尾巴、橫軸、大數字都用它） */
  unit: '秒',
  /** 右欄三張卡的小標（第三張是 PERF 的 where） */
  runTitle: '跑完一次',
  callsTitle: '呼叫 API',
  callsUnit: '次',
} as const;

/* ════════════════════════════════════════════════════════════
 * 第 9 頁〈收穫與 Q&A〉
 * ════════════════════════════════════════════════════════════ */

/** 左欄 2×2 卡片上面的標題 */
export const TAKEAWAYS_TITLE = '帶回去的四件事';

/**
 * 左欄的 2×2 卡片。
 * 容量：4 張（3 張會空一格）；text 16 個字以內（兩行）、note 24 個字以內（兩行）。
 */
export const TAKEAWAYS: readonly { text: string; note: string }[] = [
  { text: '先寫 --help，AI 就知道要做什麼', note: '規格寫得出來，程式才寫得對' },
  { text: '一步一個檔案，改一步不動其他四步', note: '請 AI 改程式時範圍小，比較好檢查' },
  { text: 'AI 補上的程式，一定要自己看過', note: '日期檢查補得很好；「沒標記算進行中」要你決定' },
  {
    text: '慢的時候，先看時間花在哪一步',
    note: `${AI_SHARE_BEFORE}% 在等 AI：改成同時送出，比換電腦有用`,
  },
];

/**
 * 右欄 Q&A 卡（講者名字、帳號、網址在 TALK）。容量：invite 30 個字以內。
 * TALK.repo 留空字串時，網址那一塊整塊不顯示，repoLabel、copyWhat 用不到。
 */
export const QA = {
  kicker: 'Q&A',
  thanks: '謝謝聆聽',
  invite: '有問題現在問，或之後找我聊。',
  /** 網址上方的小標、複製鈕念給螢幕閱讀器的「複製＿＿」 */
  repoLabel: '程式碼',
  copyWhat: '網址',
} as const;
