import { useEffect, useState } from 'react';
import {
  AiAvatar,
  AppWindow,
  Badge,
  SectionLabel,
  StatusMark,
  Tag,
  statusLook,
  thinFrame,
  type StatusKind,
} from '../../components/demo-kit';

/*
 * ClarifyingQuestions：AI 先問清楚，再動手。
 *
 * 用途：示範「好的 Agent 遇到不確定的事會先停下來問」。AI 回一張比較表（✓ 符合／？ 待確認／
 * ✕ 不符合／△ 部分），表上每個「？」都對應一個要你決定的問題；右邊把問題做成可以點的選項。
 * 每回答一題，表上對應的「？」就換成依你的答案算出來的結果；三題都答完，AI 圈出要採用的那一列，
 * 再用一句話複述你的決定、開始動手。學員看得到「你的回答 → AI 怎麼決定」。
 * 適合教「在提示詞裡加一句：不清楚的先問我」。
 *
 * 容量：比較表 2～3 列（做法）× 2～3 欄（條件），問題 1～3 題、每題選項 2～3 個（目前的資料就是上限，實測過五套主題）；
 *   每一格細節約 10 字（兩行）、題目約 16 字、背景一句約 30 字、選項約 12 字。
 *
 * 要改的常數：WINDOW_TITLE、INTRO（AI 開口的那一句；空字串就連同頭像一起不顯示，比較表往上移）、
 *   CONDITIONS、CHOICES、QUESTIONS、WAITING、READY、NO_PICK，
 *   畫面上其他固定的字（表頭、圖例、標籤、進度）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - CHOICES 是比較表的列；每一格給狀態（ok / ask / no / partly）與一句細節
 * - 待確認的格子加 question: '問題 id'，點了就跳到那一題（一題可以對到好幾格）；
 *   after 依那一題選項的順序，寫「選了這個之後，這一格變成什麼」
 * - 全部答完後採用哪一列是算出來的：沒有 ✕、沒有 ？ 的列裡，✓ 最多的那一列（一樣多就選前面的）。
 *   plan 是摘要裡講這一列的那句話（「用 Zod」）
 * - QUESTIONS 的選項可以有 summary：摘要會接在 plan 後面
 * - 每一題至少要對到表上的一格
 *
 * 給講者的操作（畫面上不寫）：
 * - 虛線的格子可以點，跳到對應的那一題
 * - 再點一次已選的選項可以取消，示範答錯再改不會卡住
 *
 * 要注意：
 * - 回答之後 0.6 秒自動跳到下一題還沒回答的題目（取消不會跳）
 * - 摘要那一列平常就留著高度（顯示提示），答完才換成摘要，版面不會跳
 * - 高度預算（一行導言後 1824 × 785）：視窗標題 52 + 內容 609 + 底部 76 + 外框
 */

/* ── 資料 ─────────────────────────────────────────────── */

const WINDOW_TITLE = '對話：幫註冊表單加驗證';

/** AI 開口的那一句。空字串就連同頭像一起不顯示 */
const INTRO = '動手之前，我先比較三種做法。有 3 件事要你決定：';

const CONDITIONS = ['套件大小', 'TypeScript 型別', '非同步驗證'];

interface CellLook {
  kind: StatusKind;
  detail: string;
}

interface MatrixCell extends CellLook {
  /** 待確認的格子：對到哪一題 */
  question?: string;
  /** 回答之後這一格變成什麼：依那一題選項的順序，一個選項一個結果 */
  after?: CellLook[];
}

const CHOICES: { name: string; plan: string; cells: MatrixCell[] }[] = [
  {
    name: 'Zod',
    plan: '用 Zod',
    cells: [
      {
        kind: 'ask',
        detail: '要看你的上限',
        question: 'size',
        after: [
          { kind: 'no', detail: '約 13KB，超過 10KB' },
          { kind: 'ok', detail: '約 13KB，在 30KB 內' },
          { kind: 'ok', detail: '約 13KB，不用管' },
        ],
      },
      { kind: 'ok', detail: '從規則自動推導' },
      { kind: 'ok', detail: '內建支援' },
    ],
  },
  {
    name: 'Yup',
    plan: '用 Yup',
    cells: [
      {
        kind: 'ask',
        detail: '要看你的上限',
        question: 'size',
        after: [
          { kind: 'no', detail: '約 12KB，超過 10KB' },
          { kind: 'ok', detail: '約 12KB，在 30KB 內' },
          { kind: 'ok', detail: '約 12KB，不用管' },
        ],
      },
      {
        kind: 'ask',
        detail: '要看用不用 TS',
        question: 'ts',
        after: [
          { kind: 'partly', detail: '有些要自己標' },
          { kind: 'ok', detail: '純 JS 用不到' },
        ],
      },
      { kind: 'ok', detail: '內建支援' },
    ],
  },
  {
    name: '自己寫',
    plan: '自己寫驗證',
    cells: [
      { kind: 'ok', detail: '不用裝套件' },
      {
        kind: 'ask',
        detail: '要看用不用 TS',
        question: 'ts',
        after: [
          { kind: 'partly', detail: '型別要自己寫' },
          { kind: 'ok', detail: '純 JS 用不到' },
        ],
      },
      {
        kind: 'ask',
        detail: '這次要不要做？',
        question: 'async',
        after: [
          { kind: 'partly', detail: '要自己接 API' },
          { kind: 'ok', detail: '這次不用做' },
        ],
      },
    ],
  },
];

interface Question {
  id: string;
  /** 分頁上的短字 */
  tab: string;
  title: string;
  /** 一句背景：為什麼要問 */
  context: string;
  options: { label: string; summary?: string }[];
}

/** 題目順序跟比較表的欄一樣：套件大小 → 型別 → 非同步驗證 */
const QUESTIONS: Question[] = [
  {
    id: 'size',
    tab: '套件大小',
    title: '套件大小有上限嗎？',
    context: '註冊頁要在手機上很快打開，三種做法的大小差很多。',
    options: [{ label: '10KB 以內' }, { label: '30KB 以內' }, { label: '不在意' }],
  },
  {
    id: 'ts',
    tab: 'TypeScript',
    title: '專案有用 TypeScript 嗎？',
    context: '有的話，驗證規則最好能直接產生型別，不用寫兩次。',
    options: [
      { label: '有，要完整型別', summary: '補上完整型別' },
      { label: '沒有，純 JavaScript', summary: '先不管型別' },
    ],
  },
  {
    id: 'async',
    tab: '檢查帳號',
    title: '要不要檢查帳號是否已被註冊？',
    context: '要多呼叫一支 API，畫面也要多一個「檢查中」的狀態。',
    options: [
      { label: '要，輸入完就檢查', summary: '加上帳號重複檢查' },
      { label: '先不要', summary: '先不做非同步驗證' },
    ],
  },
];

/** 還沒答完時，摘要那一列的提示 */
const WAITING = '3 題都回答之後，AI 才會選定做法、開始改程式。';
/** 答完之後的開頭與結尾 */
const READY = { lead: '照你的回答：', tail: '。我開始改了。' };
/** 三種做法都有不符合的地方時（改資料時才可能發生） */
const NO_PICK = '三種做法都有不符合的地方，我們再談一下條件。';

const OPTION_MARKS = ['A', 'B', 'C'];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 視窗標題列右邊 */
  windowTag: '示意',
  /** 比較表：左上角的表頭、被採用那一列的標籤、下面圖例最後一項 */
  rowHeader: '做法',
  adopted: '✓ 採用',
  dashedLegend: '虛線格：等你回答的事',
  /** 右邊：小標、題目旁的狀態 */
  panelTitle: '要你決定的事',
  waiting: '等你回答',
  answered: '✓ 已回答',
  /** 底部進度 */
  progress: (done: number, total: number) => `${done} / ${total} 已回答`,
};

/** 回答之後，自動跳到下一題的等待時間 */
const ADVANCE_MS = 600;

type Answers = Record<string, number | undefined>;

/* ── 計算 ─────────────────────────────────────────────── */

/** 比較表的欄：做法 170 + 條件平分 */
const MATRIX_COLUMNS = {
  gridTemplateColumns: `170px repeat(${CONDITIONS.length}, minmax(0, 1fr))`,
};

/** 這一格現在的樣子：還沒回答就是原本的「？」，回答了就換成 after 裡對應的結果 */
function cellNow(cell: MatrixCell, answers: Answers): CellLook {
  if (!cell.question || !cell.after) return cell;
  const i = answers[cell.question];
  return i === undefined ? cell : (cell.after[i] ?? cell);
}

/** 採用哪一列：沒有 ✕、沒有 ？ 的列裡 ✓ 最多的；一樣多選前面的；都不行回傳 -1 */
function pickRow(answers: Answers) {
  let best = -1;
  let bestScore = -1;
  CHOICES.forEach((row, r) => {
    const looks = row.cells.map((cell) => cellNow(cell, answers));
    if (looks.some((look) => look.kind === 'no' || look.kind === 'ask')) return;
    const score = looks.filter((look) => look.kind === 'ok').length;
    if (score > bestScore) {
      best = r;
      bestScore = score;
    }
  });
  return best;
}

/** 從 from 的下一題開始找，第一題還沒回答的（都答了回傳 undefined） */
function nextOpen(from: string, answers: Answers) {
  const at = QUESTIONS.findIndex((q) => q.id === from);
  return [...QUESTIONS.slice(at + 1), ...QUESTIONS.slice(0, at)].find(
    (q) => answers[q.id] === undefined,
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function ClarifyingQuestions() {
  const [activeId, setActiveId] = useState(QUESTIONS[0].id);
  const [answers, setAnswers] = useState<Answers>({});
  /** 回答之後要自動跳去的題目（n 讓同一題連續兩次也會重新計時） */
  const [advance, setAdvance] = useState<{ id: string; n: number } | null>(null);
  const active = QUESTIONS.find((q) => q.id === activeId) ?? QUESTIONS[0];
  const answered = QUESTIONS.filter((q) => answers[q.id] !== undefined).length;
  const allDone = answered === QUESTIONS.length;
  const picked = allDone ? pickRow(answers) : -1;
  const summary =
    picked < 0
      ? ''
      : [
          CHOICES[picked].plan,
          ...QUESTIONS.map((q) => {
            const i = answers[q.id];
            return i === undefined ? undefined : q.options[i].summary;
          }),
        ]
          .filter(Boolean)
          .join('、');

  useEffect(() => {
    if (!advance) return;
    const timer = setTimeout(() => setActiveId(advance.id), ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [advance]);

  const choose = (qid: string, i: number) => {
    const cancel = answers[qid] === i;
    const next = { ...answers, [qid]: cancel ? undefined : i };
    setAnswers(next);
    const target = cancel ? undefined : nextOpen(qid, next);
    setAdvance((prev) => (target ? { id: target.id, n: (prev?.n ?? 0) + 1 } : null));
  };

  const open = (qid: string) => {
    setAdvance(null);
    setActiveId(qid);
  };

  return (
    <AppWindow
      title={WINDOW_TITLE}
      right={TEXT.windowTag}
      label="AI 先問清楚再動手"
      className="size-full"
      bodyClassName="grid min-h-0 flex-1 grid-cols-[980px_1fr] gap-7 p-6"
      footer={
        <div className="flex h-11 items-center gap-5" aria-live="polite">
          <span className="flex shrink-0 items-center gap-2">
            {QUESTIONS.map((q) => (
              <Badge
                key={q.id}
                size={28}
                tone={answers[q.id] !== undefined ? 'teal' : 'panel'}
                fontSize={16}
                label={answers[q.id] !== undefined ? `${q.tab}：已回答` : `${q.tab}：還沒回答`}
              >
                {answers[q.id] !== undefined ? '✓' : ''}
              </Badge>
            ))}
          </span>
          <span className="shrink-0 font-display text-[24px] font-bold whitespace-nowrap text-paper">
            {TEXT.progress(answered, QUESTIONS.length)}
          </span>
          {allDone ? (
            <p key="done" className="slide-enter flex min-w-0 items-center gap-3 text-[22px] font-bold text-paper">
              <StatusMark kind={picked < 0 ? 'ask' : 'ok'} size={34} pop />
              {picked < 0 ? NO_PICK : `${READY.lead}${summary}${READY.tail}`}
            </p>
          ) : (
            <p key="wait" className="text-[21px] text-muted">
              {WAITING}
            </p>
          )}
        </div>
      }
    >
      {/* 左：AI 的回覆 + 比較表 */}
      <div className="flex min-h-0 flex-col gap-5">
        {INTRO && (
          <div className="flex items-start gap-4">
            <AiAvatar size={52} />
            <p className="pt-1 text-[22px] leading-snug font-semibold text-paper">{INTRO}</p>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border-frame border-line bg-panel">
          <div
            className="grid h-14 items-center gap-x-3 border-l-[6px] border-l-transparent bg-ink-soft pr-5 pl-[14px] text-[20px] font-bold text-paper"
            style={MATRIX_COLUMNS}
          >
            <span>{TEXT.rowHeader}</span>
            {CONDITIONS.map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
          {CHOICES.map((row, r) => {
            const chosen = picked === r;
            const dimmed = picked >= 0 && !chosen;
            return (
              <div
                key={row.name}
                aria-current={chosen ? 'true' : undefined}
                className={`grid h-[124px] items-center gap-x-3 border-t border-l-[6px] border-t-line-soft pr-5 pl-[14px] transition-opacity duration-300 ${
                  chosen ? 'border-l-acid' : 'border-l-transparent'
                } ${dimmed ? 'opacity-50' : ''}`}
                style={MATRIX_COLUMNS}
              >
                <span className="flex flex-col items-start gap-1.5">
                  <span
                    className={`rounded-full bg-panel-lift px-4 py-1 text-[22px] font-bold whitespace-nowrap text-paper ${thinFrame} border-line`}
                  >
                    {row.name}
                  </span>
                  {chosen && (
                    <Tag key="pick" className="animate-bounce-in">
                      {TEXT.adopted}
                    </Tag>
                  )}
                </span>
                {row.cells.map((cell, i) => (
                  <MatrixCellView
                    key={CONDITIONS[i]}
                    cell={cell}
                    look={cellNow(cell, answers)}
                    active={cell.question === activeId}
                    onPick={open}
                  />
                ))}
              </div>
            );
          })}
        </div>

        <p className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-[18px] text-muted">
          {(['ok', 'ask', 'no', 'partly'] as const).map((kind) => (
            <StatusMark key={kind} kind={kind} size={26} word wordSize={18} />
          ))}
          <span className="inline-flex items-center gap-2">
            <span className="inline-block h-6 w-10 rounded-md border-2 border-dashed border-line" aria-hidden />
            {TEXT.dashedLegend}
          </span>
        </p>
      </div>

      {/* 右：要你決定的事 */}
      <section
        aria-label="要你決定的事"
        className="flex min-h-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel-lift p-6"
      >
        <SectionLabel>{TEXT.panelTitle}</SectionLabel>
        <div role="group" aria-label="問題" className="flex shrink-0 flex-wrap gap-2">
          {QUESTIONS.map((q, i) => {
            const on = q.id === activeId;
            const done = answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={on}
                onClick={() => open(q.id)}
                className={`pressable inline-flex h-11 items-center gap-2 rounded-full py-1 pr-4 pl-1.5 text-[20px] font-semibold whitespace-nowrap border-line ${
                  on ? 'bg-acid text-on-accent' : `bg-panel text-paper hover:bg-ink-soft ${thinFrame}`
                }`}
              >
                <Badge
                  size={32}
                  tone={done ? 'teal' : 'amber'}
                  fontSize={17}
                  label={done ? '已回答' : `第 ${i + 1} 題`}
                >
                  {done ? '✓' : i + 1}
                </Badge>
                {q.tab}
              </button>
            );
          })}
        </div>

        <div key={active.id} className="slide-enter flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex items-center gap-3">
            <p className="text-[27px] leading-snug font-bold text-paper">{active.title}</p>
            {answers[active.id] === undefined ? (
              <Tag tone="amber" className="ml-auto">
                {TEXT.waiting}
              </Tag>
            ) : (
              <Tag tone="teal" className="ml-auto">
                {TEXT.answered}
              </Tag>
            )}
          </div>
          <p className="text-[20px] leading-snug text-muted">{active.context}</p>
          <ul className="mt-2 flex flex-col gap-3">
            {active.options.map((option, i) => {
              const on = answers[active.id] === i;
              return (
                <li key={option.label}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(active.id, i)}
                    className={`pressable flex h-16 w-full items-center gap-4 rounded-xl px-5 text-left text-[23px] font-semibold border-line ${
                      on ? 'bg-acid text-on-accent' : `bg-panel text-paper hover:bg-ink-soft ${thinFrame}`
                    }`}
                  >
                    <Badge size={34} tone={on ? 'highlight' : 'panel'} fontSize={18}>
                      {on ? '✓' : OPTION_MARKS[i]}
                    </Badge>
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </AppWindow>
  );
}

/* ── 比較表的一格 ─────────────────────────────────────── */

function MatrixCellView({
  cell,
  look,
  active,
  onPick,
}: {
  cell: MatrixCell;
  /** 這一格現在的樣子（回答之後會換掉） */
  look: CellLook;
  /** 這一格對到的題目正在看 */
  active: boolean;
  onPick: (questionId: string) => void;
}) {
  const resolved = look !== cell;
  const body = (
    <>
      {/* 換 key：回答之後新的圓章重新蓋一次，看得出「這一格因為你的回答變了」 */}
      <StatusMark key={look.kind} kind={look.kind} size={32} word wordSize={20} pop={resolved} />
      <span className="text-[18px] leading-snug text-muted">{look.detail}</span>
    </>
  );

  if (!cell.question) {
    return <span className="flex flex-col items-start gap-1.5 px-3">{body}</span>;
  }

  const target = cell.question;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${statusLook[look.kind].word}：${look.detail}，看這一題`}
      onClick={() => onPick(target)}
      className={`flex flex-col items-start gap-1.5 justify-self-stretch rounded-xl border-2 px-3 py-2 text-left transition-colors ${
        active
          ? 'border-solid border-line bg-highlight'
          : 'border-dashed border-line hover:bg-panel-lift'
      }`}
    >
      {body}
    </button>
  );
}
