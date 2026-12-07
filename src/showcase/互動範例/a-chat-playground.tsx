import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { CodeBlock } from '../../components/CodeBlock';
import {
  AiAvatar,
  AppWindow,
  Badge,
  PillGroup,
  SectionLabel,
  Tag,
  TailText,
  TypingDots,
  UserBubble,
  pillClass,
  prefersReducedMotion,
  thinFrame,
  type PillOption,
} from '../../components/demo-kit';
import type { CodeBlock as CodeSpec } from '../../types/slide';

/*
 * ChatPlayground：預設提問的對話模擬，AI 的回覆一段一段串流出來。
 *
 * 用途：想示範「問 AI 一句、它怎麼回」，又不想在課堂上真的連線等它。
 * 學員點下面的膠囊換題目，AI 先「思考中」半秒，再兩個字兩個字打出來；
 * 程式碼一行一行出現。點回覆泡泡或「直接顯示」可以馬上看完整回覆。
 *
 * 容量：CHAT_PROMPTS 2～4 題（膠囊字約 7 字，4 題時下面那一排剛好排滿）；CHAT_TIPS 2～4 張卡（每張標題約 9 字、說明約 22 字）。
 *   4 題、4 張卡實測過五套主題。
 *
 * 要改的常數：CHAT_PROMPTS、CHAT_TIPS，畫面上其他固定的字（視窗標題、模式標籤、按鈕、右欄小標）在 TEXT。
 * 依賴：demo-kit 與 src/components/CodeBlock，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - 回覆由幾段 ReplyPart 組成：text（一段話）、list（編號清單）、code（有語法色的程式碼）、
 *   mono（commit message、指令這類不需要語法色的等寬字）、sources（出處清單）。
 * - 文字裡用 `反引號` 包起來的會變成行內程式碼；[1] 會變成第 1 號出處的小圓點。
 * - tip 是右欄第幾張卡（0 起算）：選到這一題時，那張卡會亮起來。
 *
 * 要注意：
 * - 回覆泡泡的最終大小先用一份看不見的完整回覆撐好，打字的那一層疊在上面，
 *   所以串流時旁邊的東西不會跳。回覆不要長到超出視窗（約 6～8 行字＋一段 4 行程式碼）。
 * - 程式碼每一行不要超過 60 個字元，太長會在泡泡裡出現捲軸。
 * - 一開始就顯示第一題的完整回覆（基準狀態是完整畫面）；系統設定「減少動態效果」時不串流。
 */

/* ── 資料 ─────────────────────────────────────────────── */

/** 回覆的一段 */
type ReplyPart =
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; code: CodeSpec }
  | { kind: 'mono'; text: string }
  | { kind: 'sources'; items: string[] };

interface ChatPrompt {
  id: string;
  /** 下面膠囊上的字 */
  label: string;
  /** 你問的那句話 */
  ask: string;
  /** 跟著問題一起貼上的錯誤訊息或程式碼（等寬字，可省略） */
  paste?: string;
  /** chat：一般對話；search：查資料、附出處（標題列右邊的小標籤會換） */
  mode: 'chat' | 'search';
  /** 對應右欄第幾張卡（0 起算） */
  tip: number;
  reply: ReplyPart[];
}

const CHAT_PROMPTS: ChatPrompt[] = [
  {
    id: 'error',
    label: '這個錯誤是什麼',
    ask: '這個錯誤是什麼意思？',
    paste: "TypeError: Cannot read properties of undefined (reading 'map')",
    mode: 'chat',
    tip: 0,
    reply: [
      {
        kind: 'text',
        text: '`items` 還是 undefined 的時候，就被拿去呼叫 `.map()` 了。常見三個原因：',
      },
      {
        kind: 'list',
        items: [
          '資料還沒載入完，畫面就先 render 了',
          'API 回傳的格式跟你預期的不一樣',
          'useState 的預設值寫成 undefined',
        ],
      },
      {
        kind: 'text',
        text: '最快的修法：先給預設值，寫成 `(items ?? []).map(…)`。',
      },
    ],
  },
  {
    id: 'commit',
    label: '寫 commit message',
    ask: '幫我寫這次改動的 commit message。',
    mode: 'chat',
    tip: 1,
    reply: [
      { kind: 'text', text: '照這次的 diff，建議這樣寫：' },
      {
        kind: 'mono',
        text: 'fix(cart): 購物車為空時不再呼叫 items.map\n\n- useState 的預設值改成空陣列\n- 補上空購物車的測試',
      },
      { kind: 'text', text: '第一行寫「改了什麼」，括號裡是影響的範圍。' },
    ],
  },
  {
    id: 'function',
    label: '寫一個函式',
    ask: '用 TypeScript 寫一個檢查 Email 格式的函式。',
    mode: 'chat',
    tip: 1,
    reply: [
      { kind: 'text', text: '好，這是最基本的版本：' },
      {
        kind: 'code',
        code: {
          language: 'typescript',
          filename: 'isEmail.ts',
          code: [
            'export function isEmail(value: string): boolean {',
            '  const pattern = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;',
            '  return pattern.test(value.trim());',
            '}',
          ].join('\n'),
        },
      },
      {
        kind: 'text',
        text: '它只檢查格式。要確定信箱真的收得到信，還是要寄驗證信。',
      },
    ],
  },
  {
    id: 'cite',
    label: '附上出處',
    ask: '`?.` 跟 `??` 差在哪裡？請附上出處。',
    mode: 'search',
    tip: 2,
    reply: [
      {
        kind: 'text',
        text: '`a?.b`：a 是 null 或 undefined 時直接回傳 undefined，不會報錯。[1]',
      },
      {
        kind: 'text',
        text: '`a ?? b`：只有 a 是 null 或 undefined 時，才改用 b。[1]',
      },
      {
        kind: 'text',
        text: '專案規定預設值一律用 `??`，免得 0 和空字串被換掉。[2]',
      },
      {
        kind: 'sources',
        items: [
          '官方文件：Optional chaining、Nullish coalescing',
          '專案 README.md：程式風格',
        ],
      },
    ],
  },
];

/** 右欄的三張卡：這一頁要帶走的習慣 */
const CHAT_TIPS = [
  { title: '錯誤訊息整段貼上', note: '不要只說「壞掉了」，它才知道從哪裡查起' },
  { title: '說清楚要什麼格式', note: '先講要 commit message、函式還是清單' },
  { title: '要出處就直接說', note: '附上來源，你才能自己點進去核對' },
];

/** 畫面上固定的字 */
const TEXT = {
  /** 視窗標題列：AI 的名字，右邊是這一題的模式（CHAT_PROMPTS 的 mode） */
  assistant: '專案助理',
  modeSearch: '查資料・附出處',
  modeChat: '一般對話',
  /** 視窗底部：膠囊前的小字、右邊的按鈕（串流中／播完） */
  pickLabel: '換一題問問看',
  skip: '直接顯示',
  again: '↻ 再問一次',
  /** 回覆裡出處清單的小標 */
  sources: '來源',
  /** 右欄小標（CHAT_TIPS 的張數改了，這裡的「三個」也要跟著改） */
  tipsTitle: '問 AI 的三個習慣',
};

/** 串流的節奏：每一拍 40 毫秒、一拍兩個字；程式碼一行 3 拍；出處一筆 4 拍；思考中 13 拍（約半秒） */
const TICK_MS = 40;
const CHARS_PER_TICK = 2;
const LINE_TICKS = 3;
const SOURCE_TICKS = 4;
const THINK_TICKS = 13;

/* ── 文字：`行內程式碼` 與 [1] 出處 ───────────────────── */

type Piece = { kind: 'text' | 'code'; text: string } | { kind: 'cite'; n: number };

const RICH = /`([^`]+)`|\[(\d+)\]/g;

function parseRich(text: string): Piece[] {
  const pieces: Piece[] = [];
  let last = 0;
  for (const match of text.matchAll(RICH)) {
    const at = match.index ?? 0;
    if (at > last) pieces.push({ kind: 'text', text: text.slice(last, at) });
    if (match[1] !== undefined) pieces.push({ kind: 'code', text: match[1] });
    else pieces.push({ kind: 'cite', n: Number(match[2]) });
    last = at + match[0].length;
  }
  if (last < text.length) pieces.push({ kind: 'text', text: text.slice(last) });
  return pieces;
}

/** 一段文字算幾個字（出處圓點算一個） */
function richLength(text: string) {
  return parseRich(text).reduce(
    (sum, piece) => sum + (piece.kind === 'cite' ? 1 : piece.text.length),
    0,
  );
}

/** 只留前 limit 個字：回傳每一片要露出幾個字（還沒輪到的片不回傳） */
function clipPieces(pieces: Piece[], limit: number) {
  const out: { piece: Piece; take: number }[] = [];
  let left = limit;
  for (const piece of pieces) {
    if (left <= 0) break;
    const size = piece.kind === 'cite' ? 1 : piece.text.length;
    const take = Math.min(size, left);
    out.push({ piece, take });
    left -= take;
  }
  return out;
}

/** 出處的小圓點 */
function Cite({ n }: { n: number }) {
  return (
    <Badge
      size={28}
      tone="amber"
      fontSize={16}
      label={`出處 ${n}`}
      className="mx-1 align-[-4px]"
    >
      {n}
    </Badge>
  );
}

/** 照 limit 個字顯示一段文字（串流用）；limit 沒給就整段 */
function Rich({
  text,
  limit = Number.POSITIVE_INFINITY,
  codeClass = 'bg-ink-soft',
}: {
  text: string;
  limit?: number;
  codeClass?: string;
}) {
  return (
    <>
      {clipPieces(parseRich(text), limit).map(({ piece, take }, i) => {
        if (piece.kind === 'cite') return <Cite key={i} n={piece.n} />;
        const shown = piece.text.slice(0, take);
        return piece.kind === 'code' ? (
          <code
            key={i}
            className={`rounded-md px-1.5 font-mono text-[0.9em] whitespace-nowrap text-paper ${codeClass}`}
          >
            {shown}
          </code>
        ) : (
          <Fragment key={i}>{shown}</Fragment>
        );
      })}
    </>
  );
}

/* ── 串流：把回覆拆成一格一格 ─────────────────────────── */

/** 每一段裡的「格」有多大：文字是字數，程式碼、出處是一行一格 */
function unitSizes(part: ReplyPart): number[] {
  switch (part.kind) {
    case 'text':
      return [richLength(part.text)];
    case 'list':
      return part.items.map(richLength);
    case 'code':
      return part.code.code.split('\n').map(() => 1);
    case 'mono':
      return part.text.split('\n').map(() => 1);
    case 'sources':
      return part.items.map(() => 1);
  }
}

function unitCost(part: ReplyPart, size: number) {
  if (part.kind === 'text' || part.kind === 'list') {
    return Math.ceil(size / CHARS_PER_TICK);
  }
  return part.kind === 'sources' ? SOURCE_TICKS : LINE_TICKS;
}

function totalTicks(prompt: ChatPrompt) {
  return prompt.reply.reduce(
    (sum, part) =>
      sum + unitSizes(part).reduce((s, size) => s + unitCost(part, size), 0),
    THINK_TICKS,
  );
}

/** 串流了 ticks 拍之後，每一段的每一格露出多少 */
function reveal(reply: ReplyPart[], ticks: number): number[][] {
  let left = ticks;
  return reply.map((part) =>
    unitSizes(part).map((size) => {
      const cost = unitCost(part, size);
      if (left >= cost) {
        left -= cost;
        return size;
      }
      const partial =
        part.kind === 'text' || part.kind === 'list'
          ? Math.min(size, Math.max(0, left) * CHARS_PER_TICK)
          : 0;
      left = 0;
      return partial;
    }),
  );
}

/** 游標放在最後一個露出來的文字格後面 */
function caretSpot(reply: ReplyPart[], shown: number[][]): [number, number] | null {
  for (let b = shown.length - 1; b >= 0; b--) {
    for (let u = shown[b].length - 1; u >= 0; u--) {
      if (shown[b][u] > 0) {
        const kind = reply[b].kind;
        return kind === 'text' || kind === 'list' ? [b, u] : null;
      }
    }
  }
  return null;
}

function Caret() {
  return (
    <span
      className="ml-1 inline-block h-[1.05em] w-[0.5em] translate-y-[0.18em] bg-acid"
      aria-hidden
    />
  );
}

/* ── 回覆的畫面 ───────────────────────────────────────── */

function ReplyView({
  reply,
  shown,
  caret = null,
}: {
  reply: ReplyPart[];
  /** 沒給就是完整回覆 */
  shown?: number[][];
  caret?: [number, number] | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      {reply.map((part, b) => {
        const amount = (u: number) => (shown ? shown[b][u] : Number.POSITIVE_INFINITY);
        const lineCount = (lines: number) =>
          shown ? shown[b].filter((v) => v > 0).length : lines;
        const caretAt = (u: number) =>
          caret && caret[0] === b && caret[1] === u ? <Caret /> : null;
        if (amount(0) <= 0) return null;

        switch (part.kind) {
          case 'text':
            return (
              <p key={b}>
                <Rich text={part.text} limit={amount(0)} />
                {caretAt(0)}
              </p>
            );
          case 'list':
            return (
              <ol key={b} className="flex flex-col gap-1.5">
                {part.items.map((item, u) =>
                  amount(u) > 0 ? (
                    <li key={u} className="flex gap-3">
                      <span className="w-6 shrink-0 font-display font-bold text-acid">
                        {u + 1}.
                      </span>
                      <span className="min-w-0">
                        <Rich text={item} limit={amount(u)} />
                        {caretAt(u)}
                      </span>
                    </li>
                  ) : null,
                )}
              </ol>
            );
          case 'code': {
            const lines = part.code.code.split('\n');
            return (
              <div key={b} className="min-w-[560px]">
                <CodeBlock
                  codeBlock={{
                    ...part.code,
                    code: lines.slice(0, lineCount(lines.length)).join('\n'),
                  }}
                />
              </div>
            );
          }
          case 'mono': {
            const lines = part.text.split('\n');
            return (
              <pre
                key={b}
                className="rounded-xl bg-code-bg px-5 py-4 font-mono text-[20px] leading-[1.6] whitespace-pre-wrap text-code-text"
              >
                {lines.slice(0, lineCount(lines.length)).join('\n')}
              </pre>
            );
          }
          case 'sources':
            return (
              <div
                key={b}
                className="mt-1 flex flex-col gap-2 border-t-2 border-line-soft pt-3"
              >
                <span className="text-[18px] font-bold text-muted">{TEXT.sources}</span>
                {part.items.slice(0, lineCount(part.items.length)).map((item, u) => (
                  <span key={item} className="flex items-center gap-1 text-[20px] text-paper">
                    <Cite n={u + 1} />
                    {item}
                  </span>
                ))}
              </div>
            );
        }
      })}
    </div>
  );
}

/** AI 的回覆泡泡：頭像在上面對齊（串流時泡泡往下長，頭像不會跟著跑） */
function ReplyBubble({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <AiAvatar size={52} />
      <div
        className={`max-w-[88%] min-w-0 rounded-3xl rounded-tl-md bg-panel-lift px-6 py-4 text-[24px] leading-relaxed text-paper ${thinFrame} border-line`}
      >
        {children}
      </div>
    </div>
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

const PROMPT_OPTIONS: PillOption<string>[] = CHAT_PROMPTS.map((p) => ({
  id: p.id,
  label: p.label,
}));

export function ChatPlayground() {
  // 一開始就是第一題的完整回覆（基準狀態要是完整畫面），點了膠囊才開始串流
  const [state, setState] = useState(() => ({
    id: CHAT_PROMPTS[0].id,
    tick: totalTicks(CHAT_PROMPTS[0]),
    run: 0,
  }));
  const prompt = CHAT_PROMPTS.find((p) => p.id === state.id) ?? CHAT_PROMPTS[0];
  const total = totalTicks(prompt);
  const done = state.tick >= total;
  const thinking = state.tick < THINK_TICKS;
  const shown = reveal(prompt.reply, Math.max(0, state.tick - THINK_TICKS));
  const caret = done ? null : caretSpot(prompt.reply, shown);

  useEffect(() => {
    if (done) return;
    const timer = window.setTimeout(
      () => setState((s) => ({ ...s, tick: s.tick + 1 })),
      TICK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [done, state.tick]);

  const ask = (id: string) => {
    const next = CHAT_PROMPTS.find((p) => p.id === id) ?? CHAT_PROMPTS[0];
    setState((s) => ({
      id,
      tick: prefersReducedMotion() ? totalTicks(next) : 0,
      run: s.run + 1,
    }));
  };
  const finish = () => setState((s) => ({ ...s, tick: total }));

  // 看不見的完整回覆：只負責把泡泡撐到最終大小，不必每一拍重畫
  const full = useMemo(() => <ReplyView reply={prompt.reply} />, [prompt]);

  return (
    <div className="grid size-full grid-cols-[minmax(0,1fr)_420px] gap-8">
      <AppWindow
        label="對話模擬"
        title={
          <>
            <AiAvatar size={30} variant="mono" />
            {TEXT.assistant}
          </>
        }
        right={
          prompt.mode === 'search' ? (
            <Tag tone="blue" variant="soft">
              {TEXT.modeSearch}
            </Tag>
          ) : (
            <Tag tone="panel">{TEXT.modeChat}</Tag>
          )
        }
        bodyClassName="flex min-h-0 flex-1 flex-col justify-center gap-6 px-10 py-6"
        footer={
          <div className="flex items-center gap-4">
            <span className="shrink-0 text-muted">{TEXT.pickLabel}</span>
            <PillGroup
              label="預設提問"
              options={PROMPT_OPTIONS}
              value={state.id}
              onChange={ask}
            />
            <button
              type="button"
              onClick={done ? () => ask(state.id) : finish}
              className={`${pillClass(false, 'sm')} ml-auto`}
            >
              {done ? TEXT.again : TEXT.skip}
            </button>
          </div>
        }
      >
        <UserBubble key={`ask-${state.run}`} className="slide-enter">
          <span className="text-[24px]">
            <Rich text={prompt.ask} codeClass="bg-panel" />
          </span>
          {prompt.paste && (
            <span className="mt-2 block rounded-xl bg-panel px-4 py-2 font-mono text-[20px] leading-snug text-paper">
              {prompt.paste}
            </span>
          )}
        </UserBubble>

        {/* 看不見的完整回覆撐住大小，打字的那一層疊在同一格 */}
        <div className="grid" role="article" aria-label="AI 的回覆">
          <div className="invisible col-start-1 row-start-1" aria-hidden>
            <ReplyBubble>{full}</ReplyBubble>
          </div>
          <div
            className={`col-start-1 row-start-1 self-start ${done ? '' : 'cursor-pointer'}`}
            onClick={done ? undefined : finish}
            title={done ? undefined : '點一下直接顯示完整回覆'}
          >
            <ReplyBubble key={`reply-${state.run}`} className="slide-enter">
              {thinking ? (
                <TypingDots bare />
              ) : (
                <ReplyView reply={prompt.reply} shown={shown} caret={caret} />
              )}
            </ReplyBubble>
          </div>
        </div>
      </AppWindow>

      {/* 三張卡平分高度：頂邊、底邊跟左邊的對話視窗對齊 */}
      <aside className="flex min-h-0 flex-col gap-4" aria-label="這一題在示範">
        <SectionLabel>{TEXT.tipsTitle}</SectionLabel>
        {CHAT_TIPS.map((tip, i) => {
          const on = i === prompt.tip;
          return (
            <div
              key={tip.title}
              className={`relative flex flex-1 items-center gap-4 rounded-2xl border-frame border-line py-5 pr-5 pl-7 transition-colors duration-200 ${
                on ? 'bg-panel-lift' : 'bg-panel'
              }`}
            >
              {/* 這一題對應的那張卡：左邊一條實心粗條（不只靠底色） */}
              <span
                className={`absolute top-4 bottom-4 left-2 w-1.5 rounded-full bg-acid ${on ? '' : 'invisible'}`}
                aria-hidden
              />
              <Badge size={42} tone={on ? 'acid' : 'panel'}>
                {i + 1}
              </Badge>
              <span className="min-w-0">
                <span className="block text-[24px] leading-snug font-bold text-paper">
                  {tip.title}
                </span>
                <span className="mt-1 block text-[20px] leading-snug text-muted">
                  <TailText text={tip.note} />
                </span>
              </span>
            </div>
          );
        })}
      </aside>
    </div>
  );
}
