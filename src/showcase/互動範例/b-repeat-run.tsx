import { useState } from 'react';
import {
  Badge,
  SectionLabel,
  Tag,
  Verdict,
  pillClass,
  thinFrame,
  type TagTone,
} from '../../components/demo-kit';

/*
 * RepeatRunCompare：同一題重問好幾次，直接問 AI，還是讓 AI 寫程式算？
 *
 * 用途：學員以為「AI 很會算」。這一頁讓講師對同一份資料、同一個問題按好幾次：
 * 直接問 AI 的答案每次都有一點不同；讓 AI 寫一行程式來算，每次都一樣，還能看到它跑了哪一行。
 * 兩邊都按過兩次以上（REVEAL_AFTER），下面才出現結論。適合教「要精準、要能重跑的工作，請 AI 寫程式」。
 * 還沒按過的時候，兩顆按鈕是實心大按鈕（▶ 問一次／▶ 算一次），一眼看得出這一頁要先按哪裡；
 * 按過一次就換回外框的「再問一次」，不再搶畫面。
 *
 * 容量：左邊的紀錄最多 8 行（每行訊息約 28 個英數字，再長會被截斷）；問題一行約 14 字（28px 大字）；
 *   右邊兩張卡各留最近 4 次。目前的資料就是上限，實測過五套主題。
 *
 * 要改的常數：FILE_NAME、TOTAL_LINES、LOG、QUESTION、AI_ANSWERS、CODE、UNIT、CONCLUSION、HINT，
 *   兩張卡的標題與按鈕、表頭、提示在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 給講者的操作（畫面上不寫）：兩邊各按兩次以上，結論才會出現；「↻ 清空重來」回到一開始。
 *
 * 資料怎麼改：
 * - LOG 只放前 8 行（左邊的表格），完整檔案多大寫在 TOTAL_LINES
 * - AI_ANSWERS 是「直接問」每次的回答，照順序輪流；寫死的數字，重播的結果才會一樣
 * - CODE.answer 是程式算出來的答案（每次都一樣），CODE.line 是它跑的那一行
 *
 * 要注意：
 * - 紀錄只留最近 4 次，按再多次高度也不會變（版面鎖死）
 * - 「每次不太一樣」與「每次都一樣」除了顏色，還用 ≠ ＝ 兩個符號分辨
 * - 數字是示意，不是真的模型輸出；頁面上要留著「示意」兩個字
 * - 高度預算（一行導言後 1824 × 785）：左表 小標 28 + 表頭 56 + 8 列 × 84；右欄問題 72 + 兩張卡 flex-1 + 結論 72
 */

/* ── 資料 ─────────────────────────────────────────────── */

const FILE_NAME = 'app.log';
const TOTAL_LINES = '1,284';

type Level = 'ERROR' | 'WARN' | 'INFO';

const LOG: { time: string; level: Level; message: string }[] = [
  { time: '10:02:11', level: 'INFO', message: 'server started on :3000' },
  { time: '10:02:15', level: 'ERROR', message: 'db timeout after 5000ms' },
  { time: '10:02:16', level: 'WARN', message: 'retrying connection (1/3)' },
  { time: '10:02:18', level: 'INFO', message: 'GET /api/login 200' },
  { time: '10:02:19', level: 'ERROR', message: 'token expired' },
  { time: '10:02:21', level: 'INFO', message: 'GET /api/user 200' },
  { time: '10:02:24', level: 'ERROR', message: 'db timeout after 5000ms' },
  { time: '10:02:30', level: 'WARN', message: 'slow query 1.2s' },
];

const QUESTION = `這份 ${FILE_NAME} 有幾筆 ERROR？`;

/** 直接問 AI：每次的回答（輪流） */
const AI_ANSWERS = [41, 43, 40, 44, 41, 39];

const CODE = {
  answer: 42,
  line: `grep -c "ERROR" ${FILE_NAME}`,
};

const UNIT = '筆';

const CONCLUSION = '要精準、能重跑的工作，請 AI 寫程式算';

/** 問題旁邊的一句（給台下看；空字串就不顯示） */
const HINT = '同一份資料、同一個問題，答案會變嗎？';

/** 兩邊各按幾次之後出現結論 */
const REVEAL_AFTER = 2;

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 左邊表格的小標與表頭 */
  logLabel: (file: string, shown: number, total: string) => `${file}：只顯示前 ${shown} 行（整份 ${total} 行）`,
  logColumns: ['時間', '等級', '訊息'],
  /** 右上的按鈕 */
  restart: '↻ 清空重來',
  /** 兩張卡：標題、一句做法、第一次的按鈕、之後的按鈕 */
  ai: { title: '直接問 AI', how: 'AI 用「看的」數', first: '問一次', again: '再問一次' },
  code: { title: '讓 AI 寫程式來算', how: 'AI 寫一行指令，交給電腦數', first: '算一次', again: '再算一次' },
  /** 卡片裡的紀錄、程式那一行、按兩次之後的判定 */
  runNo: (n: number) => `第 ${n} 次`,
  codeLabel: '跑的是',
  noCode: '沒有跑任何程式，答案是 AI 讀完估的',
  same: '每次都一樣',
  differ: '每次不太一樣（示意）',
  /** 結論還沒出現時，下面那一格的字 */
  conclusionWait: '結論：兩邊都跑過兩次之後揭曉',
};

/* ── 元件 ─────────────────────────────────────────────── */

const levelTone: Record<Level, TagTone> = {
  ERROR: 'danger',
  WARN: 'amber',
  INFO: 'panel',
};

/** 紀錄最多留幾次 */
const KEEP = 4;

export function RepeatRunCompare() {
  const [aiRuns, setAiRuns] = useState(0);
  const [codeRuns, setCodeRuns] = useState(0);
  const done = aiRuns >= REVEAL_AFTER && codeRuns >= REVEAL_AFTER;

  return (
    <div className="grid size-full grid-cols-[740px_1fr] gap-10">
      {/* 左：資料 */}
      <div className="flex min-h-0 flex-col gap-3">
        <SectionLabel>{TEXT.logLabel(FILE_NAME, LOG.length, TOTAL_LINES)}</SectionLabel>
        <div className="overflow-hidden rounded-2xl border-frame border-line bg-panel">
          <div className="grid h-14 grid-cols-[130px_110px_1fr] items-center gap-x-4 bg-ink-soft px-5 text-[19px] font-bold text-muted">
            {TEXT.logColumns.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          {LOG.map((row, i) => (
            <div
              key={i}
              className={`grid h-[84px] grid-cols-[130px_110px_1fr] items-center gap-x-4 border-t border-line-soft px-5 ${
                i % 2 === 1 ? 'bg-panel-lift' : ''
              }`}
            >
              <span className="font-mono text-[20px] text-muted">{row.time}</span>
              <Tag tone={levelTone[row.level]} size="sm" className="justify-self-start font-mono">
                {row.level}
              </Tag>
              <span className="truncate font-mono text-[20px] text-paper">{row.message}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 右：同一題問兩種方法 */}
      <div className="flex min-h-0 flex-col gap-5">
        <div className="flex h-[72px] shrink-0 items-center gap-4">
          <p
            className={`rounded-3xl rounded-bl-md bg-acid px-7 py-3 text-[28px] leading-snug font-bold whitespace-nowrap text-on-accent`}
          >
            {QUESTION}
          </p>
          {HINT && <p className="min-w-0 text-[20px] leading-snug text-muted">{HINT}</p>}
          <button
            type="button"
            disabled={aiRuns === 0 && codeRuns === 0}
            onClick={() => {
              setAiRuns(0);
              setCodeRuns(0);
            }}
            className={`ml-auto ${pillClass(false, 'sm')} disabled:opacity-50`}
          >
            {TEXT.restart}
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
          <RunCard
            {...TEXT.ai}
            runs={aiRuns}
            answerAt={(n) => AI_ANSWERS[n % AI_ANSWERS.length]}
            onRun={() => setAiRuns((n) => n + 1)}
            same={false}
          />
          <RunCard
            {...TEXT.code}
            runs={codeRuns}
            answerAt={() => CODE.answer}
            onRun={() => setCodeRuns((n) => n + 1)}
            same
            code={CODE.line}
          />
        </div>

        <div className="flex h-[72px] shrink-0 items-center" aria-live="polite">
          {done ? (
            <Verdict kind="ok" size="lg" className="slide-enter">
              {CONCLUSION}
            </Verdict>
          ) : (
            <p
              className={`flex h-full w-full items-center rounded-2xl border-2 border-dashed border-line px-6 text-[21px] text-muted`}
            >
              {TEXT.conclusionWait}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── 一種做法的卡片 ───────────────────────────────────── */

function RunCard({
  title,
  how,
  first,
  again,
  runs,
  answerAt,
  onRun,
  same,
  code,
}: {
  title: string;
  how: string;
  first: string;
  again: string;
  runs: number;
  /** 第 n 次（0 起算）的答案 */
  answerAt: (n: number) => number;
  onRun: () => void;
  /** 每次都一樣（程式）或每次不太一樣（直接問） */
  same: boolean;
  /** 程式跑的那一行（直接問的沒有） */
  code?: string;
}) {
  const from = Math.max(runs - KEEP, 0);
  const shown = Array.from({ length: runs - from }, (_, i) => from + i);

  return (
    <section
      aria-label={title}
      className="elevate-sm flex min-h-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6"
    >
      <header className="flex shrink-0 items-start justify-between gap-3">
        <div>
          <p className="text-[26px] leading-tight font-bold text-paper">{title}</p>
          <p className="mt-1 text-[19px] text-muted">{how}</p>
        </div>
        {/* 還沒按過：實心大按鈕 + ▶，是這一頁最顯眼的東西；按過之後換回外框小按鈕 */}
        {runs === 0 ? (
          <button type="button" onClick={onRun} className={pillClass(true, 'lg')}>
            <span aria-hidden>▶</span>
            {first}
          </button>
        ) : (
          <button type="button" onClick={onRun} className={pillClass(false)}>
            <span aria-hidden>↻</span>
            {again}
          </button>
        )}
      </header>

      {/* 最近 4 次：高度固定；還沒用到的格子是虛線空位 */}
      <ol className="flex shrink-0 flex-col gap-2.5" aria-live="polite">
        {shown.map((n) => (
          <li
            key={n}
            className={`slide-enter flex h-16 shrink-0 items-center justify-between rounded-xl bg-panel-lift px-5 ${thinFrame} border-line`}
          >
            <span className="text-[20px] text-muted">{TEXT.runNo(n + 1)}</span>
            <span className="font-mono text-[28px] font-bold text-paper">
              {answerAt(n)} {UNIT}
            </span>
          </li>
        ))}
        {Array.from({ length: KEEP - shown.length }, (_, i) => (
          <li
            key={`empty-${i}`}
            className="flex h-16 shrink-0 items-center justify-between rounded-xl border-2 border-dashed border-line px-5 text-[20px] text-muted"
          >
            <span>{TEXT.runNo(shown.length + i + 1)}</span>
            <span aria-hidden>？</span>
          </li>
        ))}
      </ol>

      {/* 程式跑的那一行（直接問的這一格留白，兩張卡才等高） */}
      <div className="flex h-12 shrink-0 items-center gap-3">
        {runs > 0 &&
          (code ? (
            <>
              <span className="text-[19px] text-muted">{TEXT.codeLabel}</span>
              <code
                className={`rounded-lg bg-code-bg px-3 py-1.5 font-mono text-[20px] text-code-text ${thinFrame} border-line`}
              >
                {code}
              </code>
            </>
          ) : (
            <span className="text-[19px] text-muted">{TEXT.noCode}</span>
          ))}
      </div>

      {/* 兩次以上才出現：符號 + 字，不只靠顏色 */}
      <div className="mt-auto flex h-12 shrink-0 items-center gap-3">
        {runs >= REVEAL_AFTER && (
          <p className="slide-enter flex items-center gap-3 text-[22px] font-bold text-paper">
            <Badge size={40} tone={same ? 'teal' : 'coral'} fontSize={24}>
              {same ? '＝' : '≠'}
            </Badge>
            {same ? TEXT.same : TEXT.differ}
          </p>
        )}
      </div>
    </section>
  );
}
