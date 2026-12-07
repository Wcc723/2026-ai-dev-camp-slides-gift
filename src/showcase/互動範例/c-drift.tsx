import { useEffect, useState, type ReactNode } from 'react';
import {
  Badge,
  PillGroup,
  SectionLabel,
  SegmentedSwitch,
  StatusMark,
  TailText,
  UserBubble,
  Verdict,
  pillClass,
  prefersReducedMotion,
  solidBg,
  toneVar,
  useBeat,
  useEntered,
  type PillOption,
  type StatusKind,
  type Tone,
} from '../../components/demo-kit';

/*
 * PathDriftBoard：同一句話跑三次、步驟一多就越偏，讓學員親手按出「AI 的路線會晃」。
 *
 * 用途：「AI 每次結果不一樣」「長任務容易偏」用講的很抽象。這裡把一件工作畫成
 * 從起點走到終點的路線：
 * - 同一句跑三次：選「隨口問」或「講清楚再問」，每按一次「跑一次」畫出一條會晃的線，
 *   右邊同步出現那一次的成果。隨口問三次落在三個地方；講清楚還是會晃，但都走到終點。
 * - 步驟一多：選 1／3／6 步的任務，按「讓 AI 開始做」，每一段接著上一段畫，
 *   右邊逐步列出「這一步偏在哪」，最後一句結論。
 * - 最下面的結論列「跑完才亮」：還沒跑之前是一句中性的提示（先跑三次，再看結論），
 *   隨口問跑完是一句過場（三次三個樣，換講清楚再跑），講清楚跑完、長任務跑完才亮出結論。
 *   台下動手之前不會先看到答案。
 *
 * 容量：問法固定兩種（vague 隨口問、clear 講清楚；結論列的順序靠這兩個 id），每種跑 3 次（三種顏色）；
 *   任務 3 件（rename／api／long），每件 1～6 步（右邊清單固定 6 列高）。成果 12 字內、步驟名稱 6 字內、偏差 12 字內，
 *   講清楚的提示詞 3 行內（約 54 字）。目前的資料就是上限，實測過五套主題。
 *
 * 要改的常數：PROMPTS、TASKS、BANNER、BANNER_WAIT、MODES，畫面上其他固定的字（圖例、按鈕、小標）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - PROMPTS：兩種問法的提示詞、三次的成果（answers，12 個字以內）、三次的落點（ends，座標見 LAYOUT）。
 * - TASKS：每件任務的步驟（name 6 個字以內、slip 12 個字以內）與每一步的實際落點 points（數量要跟步驟一樣）。
 *   最後一個落點離終點越遠，代表偏得越多。slip 要寫真的「偏」，不要寫好結果。
 *   after：跑完之後結論列的過場句；null 代表這件任務跑完就亮出最後的結論（BANNER.steps）。
 *   rest：步驟不到 6 步時，清單下面空出來的地方要放的一句對照。
 * - JITTER：線的晃動量，寫死的數字，所以每次重播長得一樣（不要改成亂數）。
 *
 * 要注意：
 * - 路線圖的座標系是 1000 × 470（SVG viewBox），HTML 的號碼徽章用百分比疊在同一個框上。
 *   號碼畫成 HTML 而不是 SVG 文字，是因為稽核腳本量 SVG 文字的對比時看的是外層底色。
 * - 換問法、換任務就重新開始；右邊的清單固定列高，換任務時版面不會跳。
 * - 減少動態效果時線直接畫好、號碼直接出現。
 */

/* ── 資料 ─────────────────────────────────────────────── */

type PromptId = 'vague' | 'clear';

const PROMPTS: Record<
  PromptId,
  {
    label: string;
    text: string;
    answers: string[];
    /** 三次走到的終點（SVG 座標） */
    ends: { x: number; y: number }[];
    /** 晃動幅度 */
    wobble: number;
    mark: StatusKind;
    verdict: string;
  }
> = {
  vague: {
    label: '隨口問',
    text: '幫我做一個登入頁。',
    answers: ['只有一頁純 HTML', '一整套新的 React 專案', '有表單，但沒有任何驗證'],
    ends: [
      { x: 860, y: 78 },
      { x: 866, y: 398 },
      { x: 790, y: 330 },
    ],
    wobble: 22,
    mark: 'no',
    verdict: '三次三個樣，都不是你要的',
  },
  clear: {
    label: '講清楚再問',
    text: '用 React + Tailwind 做登入頁：Email 與密碼兩個欄位，錯誤訊息顯示在欄位下方，送出時按鈕停用。',
    answers: ['欄位離開時才檢查', '驗證抽成一個 hook', '錯誤訊息多了圖示'],
    // 停在終點圓的左上、左下、正左，號碼不會蓋到「終點」兩個字
    ends: [
      { x: 886, y: 196 },
      { x: 886, y: 274 },
      { x: 862, y: 235 },
    ],
    wobble: 18,
    mark: 'ok',
    verdict: '細節略有不同，三次都到位',
  },
};

type TaskId = 'rename' | 'api' | 'long';

const TASKS: Record<
  TaskId,
  {
    label: string;
    steps: { name: string; slip: string }[];
    points: { x: number; y: number }[];
    mark: StatusKind;
    verdict: string;
    after: string | null;
    rest?: string;
  }
> = {
  rename: {
    label: '改變數名稱',
    steps: [{ name: '改名稱', slip: '晃一下，還在範圍內' }],
    points: [{ x: 872, y: 258 }],
    mark: 'ok',
    verdict: '一步就到：晃一下還在範圍內',
    after: '只有 1 步。換「長任務」，看偏差怎麼一路疊起來。',
    rest: '步驟少，偏差沒機會疊起來',
  },
  api: {
    label: '加一支 API',
    steps: [
      { name: '讀現有路由', slip: '漏看了一個 middleware' },
      { name: '寫新路由', slip: '沒套到登入驗證' },
      { name: '寫測試', slip: '測試也沒測到驗證' },
    ],
    points: [
      { x: 389, y: 214 },
      { x: 655, y: 172 },
      { x: 906, y: 112 },
    ],
    mark: 'partly',
    verdict: '偏了一段：每一步都接著前一步做',
    after: '3 步就偏了一段。換「長任務」看看會偏多遠。',
    rest: '再多幾步，偏差會繼續疊上去',
  },
  long: {
    label: '長任務',
    steps: [
      { name: '讀設定檔', slip: '讀到舊的設定檔' },
      { name: '看資料結構', slip: '誤判了一個欄位' },
      { name: '寫型別', slip: '型別跟著寫錯' },
      { name: '寫測試', slip: '測試照錯的型別寫' },
      { name: '跑 CI', slip: 'CI 過了，沒測到新欄位' },
      { name: '上線', slip: '上線之後才壞' },
    ],
    points: [
      { x: 257, y: 249 },
      { x: 389, y: 271 },
      { x: 522, y: 301 },
      { x: 655, y: 339 },
      { x: 787, y: 383 },
      { x: 906, y: 431 },
    ],
    mark: 'no',
    verdict: '偏很遠：小錯一路疊到上線',
    after: null,
  },
};

/** 三次（三件任務）各一個顏色，號碼徽章也用同一色，不只靠線的顏色分辨 */
const RUN_TONES: Tone[] = ['acid', 'coral', 'violet'];

/** 每一次的晃動係數（-1～1），寫死，每次重播都長一樣 */
const JITTER = [
  [0.6, -0.9, 0.4, 1, -0.5, -0.8, 0.7, 0.2, -1, 0.5, 0.9, -0.4, 0.3],
  [-0.7, 0.5, 1, -0.6, -0.2, 0.9, -1, 0.4, 0.6, -0.8, 0.2, 0.7, -0.5],
  [0.3, 1, -0.6, -0.9, 0.8, 0.1, -0.7, 1, -0.3, -0.6, 0.9, -0.2, 0.5],
];

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  /** 最上面：切換鈕右邊的一句（照模式） */
  modeNote: {
    runs: '同一句話跑三次，看三次走到哪裡',
    steps: '一件工作拆成好幾步，每一步都接著上一步做',
  },
  /** 路線圖：右上的圖例、起點與終點 */
  legendPlanned: '你以為的路線',
  legendNode: '原本該到的節點',
  legendActual: 'AI 實際走的路線',
  legendActualMany: 'AI 實際走的路線（每次一色）',
  start: { name: '起點', note: '送出提示詞' },
  goal: { name: '終點', note: '你要的成果' },
  /** 同一句跑三次：右欄 */
  promptLabel: '怎麼問',
  resultsLabel: (count: number, total: number) => `AI 的成果（${count}／${total}）`,
  runFirst: '跑一次',
  runAgain: '再跑一次',
  runReset: '重來',
  runSlot: (n: number) => `第 ${n} 次`,
  runsWait: '跑完三次，看結果',
  /** 步驟一多：右欄 */
  stepsNote: (n: number) => `${n} 步`,
  stepsLabel: (label: string) => `AI 一步一步做：${label}`,
  stepsStart: '讓 AI 開始做',
  stepsBusy: (n: number) => `做到第 ${n} 步…`,
  stepsAgain: '再做一次',
  stepsOnly: (n: number) => `這個任務只有 ${n} 步`,
  stepsWait: '做完全部的步驟，看結果',
};

const MODES: readonly PillOption<'runs' | 'steps'>[] = [
  { id: 'runs', label: '同一句跑三次' },
  { id: 'steps', label: '步驟一多' },
];

const PROMPT_OPTIONS: readonly PillOption<PromptId>[] = [
  { id: 'vague', label: PROMPTS.vague.label },
  { id: 'clear', label: PROMPTS.clear.label },
];

const TASK_IDS: TaskId[] = ['rename', 'api', 'long'];
const TASK_OPTIONS: readonly PillOption<TaskId>[] = TASK_IDS.map((id) => ({
  id,
  label: TASKS[id].label,
  note: TEXT.stepsNote(TASKS[id].steps.length),
}));

/** 最後的結論：跑完才亮出來 */
const BANNER: Record<'runs' | 'steps', string> = {
  runs: '隨機關不掉，每次都會晃一下；講得越清楚，晃完還是會走到你要的地方。',
  steps: '步驟越多，小偏差越會一路疊上去：長任務中間要放檢查點。',
};

/** 結論列還沒亮之前的提示與過場句 */
const BANNER_WAIT = {
  vague: '先跑三次，再看結論',
  vagueDone: '三次三個樣。換「講清楚再問」，再跑三次比比看。',
  clear: '講清楚之後，也跑三次看看',
  steps: '選一個任務，讓 AI 做完，再看結論',
};

/* ── 版面與時間 ───────────────────────────────────────── */

const LAYOUT = {
  /** SVG 座標系 */
  vw: 1000,
  vh: 470,
  /** 路線圖在舞台上的大小（1.1 倍） */
  board: { w: 1100, h: 517 },
  start: { x: 80, y: 235, r: 40 },
  goal: { x: 920, y: 235, r: 46 },
  /** 路線從起點圓的右緣出發 */
  fromX: 124,
} as const;

/** 線畫多久、什麼時候算落地（毫秒） */
const DRAW_MS = 900;
const LAND_AT = [DRAW_MS - 50];
/** 步驟一多：每一段出發的間隔、畫線時間 */
const SEG_GAP = 650;
const SEG_DRAW = 550;
const NONE: readonly number[] = [];
/** 每件任務第 i 段「落地」的時間（模組層級常數，useBeat 要的） */
const LANDS: Record<TaskId, readonly number[]> = {
  rename: TASKS.rename.steps.map((_, i) => i * SEG_GAP + SEG_DRAW),
  api: TASKS.api.steps.map((_, i) => i * SEG_GAP + SEG_DRAW),
  long: TASKS.long.steps.map((_, i) => i * SEG_GAP + SEG_DRAW),
};

/* ── 路線 ─────────────────────────────────────────────── */

type Pt = { x: number; y: number };

/** 起點往 end 走，中段疊上晃動；drift 讓偏差在後半段才明顯 */
function wobblePath(
  end: Pt,
  jitter: number[],
  wobble: number,
  from: Pt = { x: LAYOUT.fromX, y: LAYOUT.start.y },
) {
  const steps = jitter.length + 1;
  const points = Array.from({ length: steps + 1 }, (_, k) => {
    const t = k / steps;
    const x = from.x + (end.x - from.x) * t;
    const drift = (end.y - from.y) * t * t;
    const shake = k === 0 || k === steps ? 0 : jitter[k - 1] * wobble;
    return `${x.toFixed(1)},${(from.y + drift + shake * Math.sin(Math.PI * t)).toFixed(1)}`;
  });
  return `M ${points.join(' L ')}`;
}

/** 一段直一點的路：兩點之間平均分配，中段小幅晃動 */
function segPath(from: Pt, to: Pt, jitter: number[]) {
  const steps = 6;
  const points = Array.from({ length: steps + 1 }, (_, k) => {
    const t = k / steps;
    const shake = k === 0 || k === steps ? 0 : jitter[k % jitter.length] * 7;
    const x = from.x + (to.x - from.x) * t;
    const y = from.y + (to.y - from.y) * t + shake * Math.sin(Math.PI * t);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return `M ${points.join(' L ')}`;
}

/** 原本該到的節點：中線上平均分布，最後一個就是終點 */
function plannedOf(n: number): Pt[] {
  const { fromX, goal } = LAYOUT;
  return Array.from({ length: n }, (_, i) => ({
    x: fromX + ((goal.x - fromX) * (i + 1)) / n,
    y: goal.y,
  }));
}

/* ── 零件 ─────────────────────────────────────────────── */

/** 一條線：掛上去之後從起點畫到終點 */
function DrawnPath({ d, tone, ms }: { d: string; tone: Tone; ms: number }) {
  const entered = useEntered();
  return (
    <path
      d={d}
      pathLength={1}
      fill="none"
      stroke={toneVar(tone)}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        strokeDasharray: 1,
        strokeDashoffset: entered ? 0 : 1,
        transition: prefersReducedMotion() ? 'none' : `stroke-dashoffset ${ms}ms ease-out`,
      }}
    />
  );
}

/** 疊在路線圖上的號碼（HTML）。x、y 是 SVG 座標 */
function Pin({
  x,
  y,
  tone,
  size,
  children,
}: {
  x: number;
  y: number;
  tone: Tone;
  size: number;
  children: ReactNode;
}) {
  return (
    <span
      className="absolute z-[2] -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${(x / LAYOUT.vw) * 100}%`, top: `${(y / LAYOUT.vh) * 100}%` }}
    >
      <Badge size={size} tone={tone} lift className="animate-bounce-in">
        {children}
      </Badge>
    </span>
  );
}

/** 跑完才出現的號碼 */
function LandingPin(props: {
  x: number;
  y: number;
  tone: Tone;
  size: number;
  children: ReactNode;
}) {
  const landed = useBeat(LAND_AT) > 0;
  return landed ? <Pin {...props} /> : null;
}

/** 起點、終點的圓（字寫在 SVG 裡，壓在圓上；note 帶 panel 色光暈） */
function Stop({
  x,
  y,
  r,
  fill,
  name,
  note,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
  name: string;
  note: string;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} stroke="var(--color-line)" strokeWidth={3} />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={22}
        fontWeight={700}
        fill="var(--color-paper)"
      >
        {name}
      </text>
      <text
        x={x}
        y={y + r + 28}
        textAnchor="middle"
        fontSize={18}
        fill="var(--color-muted)"
        stroke="var(--color-panel)"
        strokeWidth={7}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        {note}
      </text>
    </g>
  );
}

/** 路線圖的外框：上面圖例，中間 1000 × 470 的 SVG + HTML 號碼 */
function Board({
  label,
  planned = false,
  tones,
  under,
  over,
  pins,
}: {
  label: string;
  /** 圖例要不要列「原本該到的節點」 */
  planned?: boolean;
  /** 路線的顏色：一種就是一色；好幾種代表「每次一色」，圖例排成並排的小段 */
  tones: readonly Tone[];
  /** 畫在起點終點下面的 SVG */
  under?: ReactNode;
  /** 畫在起點終點上面的 SVG（路線） */
  over?: ReactNode;
  pins?: ReactNode;
}) {
  const { start, goal, fromX, board, vw, vh } = LAYOUT;
  return (
    <div className="flex min-h-0 flex-col gap-1 rounded-2xl border-frame border-line bg-panel px-6 py-4">
      <div className="flex h-8 shrink-0 items-center justify-end gap-7 text-[18px] text-muted">
        <span className="flex items-center gap-2.5">
          <span className="w-10 border-t-4 border-dotted border-faint" aria-hidden />
          {TEXT.legendPlanned}
        </span>
        {planned && (
          <span className="flex items-center gap-2.5">
            <span
              className="size-5 rounded-full border-[3px] border-dashed border-faint"
              aria-hidden
            />
            {TEXT.legendNode}
          </span>
        )}
        <span className="flex items-center gap-2.5">
          <span className="flex gap-1" aria-hidden>
            {tones.map((tone) => (
              <span
                key={tone}
                className={`h-1.5 rounded-full ${solidBg[tone]} ${tones.length > 1 ? 'w-6' : 'w-10'}`}
              />
            ))}
          </span>
          {tones.length > 1 ? TEXT.legendActualMany : TEXT.legendActual}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <div
          className="relative shrink-0"
          style={{ width: board.w, height: board.h }}
          role="img"
          aria-label={label}
        >
          <svg viewBox={`0 0 ${vw} ${vh}`} className="absolute inset-0 size-full" aria-hidden>
            <line
              x1={fromX}
              y1={start.y}
              x2={goal.x - goal.r - 4}
              y2={goal.y}
              stroke="var(--color-faint)"
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="1 14"
            />
            {under}
            <Stop
              x={start.x}
              y={start.y}
              r={start.r}
              fill="var(--color-ink-soft)"
              name={TEXT.start.name}
              note={TEXT.start.note}
            />
            <Stop
              x={goal.x}
              y={goal.y}
              r={goal.r}
              fill="var(--color-highlight)"
              name={TEXT.goal.name}
              note={TEXT.goal.note}
            />
            {over}
          </svg>
          {pins}
        </div>
      </div>
    </div>
  );
}

/** 結果列：鎖高度，還沒結果時是虛線框 */
function ResultSlot({
  show,
  kind,
  delay,
  wait,
  children,
}: {
  show: boolean;
  kind: StatusKind;
  delay: number;
  wait: string;
  children: ReactNode;
}) {
  return (
    <div className="flex h-[60px] shrink-0 items-center">
      {show ? (
        <Verdict kind={kind} delay={delay}>
          {children}
        </Verdict>
      ) : (
        <span className="flex h-full w-full items-center rounded-full border-2 border-dashed border-line px-6 text-[20px] text-muted">
          {wait}
        </span>
      )}
    </div>
  );
}

/**
 * 最下面的結論列（鎖高度 68）：
 * wait＝還沒跑完的中性提示（panel 底、muted 字）；next＝過場句（panel 底、paper 字）；
 * final＝跑完亮出的結論（highlight 底），換字時從下面浮上來。
 */
function Banner({ look, text }: { look: 'wait' | 'next' | 'final'; text: string }) {
  const skin =
    look === 'final'
      ? 'bg-highlight text-[25px] font-bold text-paper'
      : look === 'next'
        ? 'bg-panel text-[24px] font-bold text-paper'
        : 'bg-panel text-[22px] font-semibold text-muted';
  return (
    <div aria-live="polite" className="h-[68px] shrink-0">
      <p
        key={text}
        className={`slide-enter flex size-full items-center gap-4 rounded-2xl border-frame border-line px-6 ${skin}`}
      >
        {look === 'final' && <StatusMark kind="ok" size={40} pop />}
        {text}
      </p>
    </div>
  );
}

/* ── 同一句跑三次 ─────────────────────────────────────── */

function RunsMode() {
  const [prompt, setPrompt] = useState<PromptId>('vague');
  const [count, setCount] = useState(0);
  const current = PROMPTS[prompt];
  const total = current.answers.length;
  const done = count >= total;

  function pick(next: PromptId) {
    setPrompt(next);
    setCount(0);
  }

  const label =
    count === 0
      ? '從起點到終點的一條虛線，AI 還沒開始跑'
      : `「${current.label}」跑了 ${count} 次：${current.verdict}`;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_600px] gap-8">
        <Board
          label={label}
          tones={RUN_TONES}
          over={Array.from({ length: count }, (_, run) => (
            <DrawnPath
              key={`${prompt}-${run}`}
              d={wobblePath(current.ends[run], JITTER[run], current.wobble)}
              tone={RUN_TONES[run]}
              ms={DRAW_MS}
            />
          ))}
          pins={Array.from({ length: count }, (_, run) => (
            <LandingPin
              key={`${prompt}-${run}`}
              x={current.ends[run].x}
              y={current.ends[run].y}
              tone={RUN_TONES[run]}
              size={42}
            >
              {run + 1}
            </LandingPin>
          ))}
        />

        <div className="flex min-h-0 flex-col justify-center gap-4">
          <div className="flex h-11 shrink-0 items-center gap-4">
            <SectionLabel>{TEXT.promptLabel}</SectionLabel>
            <SegmentedSwitch label="問法" options={PROMPT_OPTIONS} value={prompt} onChange={pick} />
          </div>
          {/* 講清楚的提示詞有三行，高度先鎖住，切換時下面不會跳 */}
          <div className="flex h-[168px] shrink-0 items-center">
            <div key={prompt} className="slide-enter w-full">
              <UserBubble className="[&>p]:max-w-full">
                <TailText text={current.text} />
              </UserBubble>
            </div>
          </div>
          <div className="flex h-12 shrink-0 items-center gap-4">
            <SectionLabel className="flex-1">{TEXT.resultsLabel(count, total)}</SectionLabel>
            <button
              type="button"
              onClick={() => setCount(done ? 0 : count + 1)}
              className={`${pillClass(!done)} min-w-[150px]`}
            >
              {done ? TEXT.runReset : count === 0 ? TEXT.runFirst : TEXT.runAgain}
            </button>
          </div>
          <ol className="flex shrink-0 flex-col gap-2.5" aria-live="polite">
            {current.answers.map((answer, i) => (
              <li key={`${prompt}-${i}`} className="flex h-[60px] items-center">
                {i < count ? (
                  <div className="slide-enter flex h-full w-full items-center gap-4 rounded-2xl rounded-bl-md border-frame border-line bg-panel px-4">
                    <Badge size={38} tone={RUN_TONES[i]} fontSize={19}>
                      {i + 1}
                    </Badge>
                    <span className="min-w-0 flex-1 text-[24px] font-bold whitespace-nowrap text-paper">
                      {answer}
                    </span>
                    <StatusMark kind={current.mark} size={32} />
                  </div>
                ) : (
                  <div className="flex h-full w-full items-center rounded-2xl border-2 border-dashed border-line px-5 text-[20px] text-muted">
                    {TEXT.runSlot(i + 1)}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <ResultSlot show={done} kind={current.mark} delay={DRAW_MS} wait={TEXT.runsWait}>
            {current.verdict}
          </ResultSlot>
        </div>
      </div>
      {/* 結論跑完才亮：隨口問跑完是過場句，講清楚跑完才是結論 */}
      {prompt === 'vague' ? (
        <Banner
          look={done ? 'next' : 'wait'}
          text={done ? BANNER_WAIT.vagueDone : BANNER_WAIT.vague}
        />
      ) : (
        <Banner look={done ? 'final' : 'wait'} text={done ? BANNER.runs : BANNER_WAIT.clear} />
      )}
    </div>
  );
}

/* ── 步驟一多 ─────────────────────────────────────────── */

/** 一件任務做一次。run 換了就整個重新掛載，線從頭畫 */
function StepsRun({
  task,
  active,
  onPick,
  onStart,
}: {
  task: TaskId;
  active: boolean;
  onPick: (id: TaskId) => void;
  onStart: () => void;
}) {
  const current = TASKS[task];
  const tone = RUN_TONES[TASK_IDS.indexOf(task)];
  const n = current.steps.length;
  const landed = useBeat(active ? LANDS[task] : NONE);
  // 第 i 段在第 i - 1 段落地後 100ms 出發（第 0 段一按就出發）
  const [started, setStarted] = useState(() => (active ? (prefersReducedMotion() ? n : 1) : 0));
  useEffect(() => {
    if (!active || started >= n || landed < started) return;
    const timer = window.setTimeout(
      () => setStarted((v) => Math.min(n, v + 1)),
      SEG_GAP - SEG_DRAW,
    );
    return () => window.clearTimeout(timer);
  }, [active, started, landed, n]);

  const finished = active && landed >= n;
  const busy = active && !finished;
  const planned = plannedOf(n);
  const from: Pt = { x: LAYOUT.fromX, y: LAYOUT.start.y };
  const label = !active
    ? `「${current.label}」要走 ${n} 步，AI 還沒開始做`
    : finished
      ? `「${current.label}」${n} 步都走完了：${current.verdict}`
      : `「${current.label}」走到第 ${landed} 步，共 ${n} 步`;

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_600px] gap-8">
        <Board
          label={label}
          planned
          tones={[tone]}
          under={
            <>
              {/* 偏差線：原本該到的節點 → 實際落點（偏不到 30 就不畫） */}
              {current.points.slice(0, landed).map((point, i) => {
                const plan = planned[i];
                const dy = point.y - plan.y;
                if (Math.abs(dy) <= 30) return null;
                const len = Math.hypot(point.x - plan.x, dy);
                const r1 = i === n - 1 ? LAYOUT.goal.r + 4 : 16;
                const ux = (point.x - plan.x) / len;
                const uy = dy / len;
                return (
                  <line
                    key={`gap-${i}`}
                    x1={plan.x + ux * r1}
                    y1={plan.y + uy * r1}
                    x2={point.x - ux * 22}
                    y2={point.y - uy * 22}
                    stroke="var(--color-line)"
                    strokeWidth={2.5}
                    strokeDasharray="3 7"
                    strokeLinecap="round"
                  />
                );
              })}
              {/* 原本該到的節點（最後一個就是終點，不另外畫） */}
              {planned.slice(0, -1).map((point) => (
                <circle
                  key={`plan-${point.x}`}
                  cx={point.x}
                  cy={point.y}
                  r={12}
                  fill="var(--color-panel)"
                  stroke="var(--color-faint)"
                  strokeWidth={3}
                  strokeDasharray="4 4"
                />
              ))}
            </>
          }
          over={current.points.slice(0, started).map((point, i) => (
            <DrawnPath
              key={`seg-${i}`}
              d={segPath(i === 0 ? from : current.points[i - 1], point, JITTER[i % JITTER.length])}
              tone={tone}
              ms={SEG_DRAW}
            />
          ))}
          pins={current.points.slice(0, landed).map((point, i) => (
            <Pin key={`pin-${i}`} x={point.x} y={point.y} tone={tone} size={i === n - 1 ? 40 : 32}>
              {i + 1}
            </Pin>
          ))}
        />

        <div className="flex min-h-0 flex-col justify-center gap-4">
          <PillGroup label="任務" options={TASK_OPTIONS} value={task} onChange={onPick} />
          <div className="flex h-12 shrink-0 items-center gap-4">
            <SectionLabel className="flex-1">{TEXT.stepsLabel(current.label)}</SectionLabel>
            <button
              type="button"
              onClick={onStart}
              disabled={busy}
              className={`${pillClass(!finished)} min-w-[190px] disabled:cursor-wait`}
            >
              {!active
                ? TEXT.stepsStart
                : busy
                  ? TEXT.stepsBusy(Math.min(landed + 1, n))
                  : TEXT.stepsAgain}
            </button>
          </div>
          {/* 固定 6 列的高度：步驟少的任務下面留白，換任務時結果列不會跳 */}
          <ol className="flex h-[298px] shrink-0 flex-col gap-1.5" aria-live="polite">
            {current.steps.map((step, i) => {
              const reached = i < landed;
              return (
                <li key={`${task}-${i}`} className="flex h-[44px] shrink-0 items-center gap-3">
                  <Badge size={34} tone={reached ? tone : 'panel'} fontSize={18}>
                    {i + 1}
                  </Badge>
                  <span className="w-[136px] shrink-0 text-[22px] font-bold whitespace-nowrap text-paper">
                    {step.name}
                  </span>
                  {reached && (
                    <span className="slide-enter text-[21px] whitespace-nowrap text-muted">
                      ・{step.slip}
                    </span>
                  )}
                </li>
              );
            })}
            {/* 步驟不到 6 步：空出來的地方放一句對照，跑完才換成那一句 */}
            {current.rest && (
              <li className="flex min-h-0 flex-1 pt-2">
                <span className="flex size-full items-center justify-center rounded-2xl border-2 border-dashed border-line px-6 text-center text-[22px] text-muted">
                  {finished ? current.rest : TEXT.stepsOnly(n)}
                </span>
              </li>
            )}
          </ol>
          <ResultSlot show={finished} kind={current.mark} delay={200} wait={TEXT.stepsWait}>
            {current.verdict}
          </ResultSlot>
        </div>
      </div>
      {finished && current.after ? (
        <Banner look="next" text={current.after} />
      ) : (
        <Banner
          look={finished ? 'final' : 'wait'}
          text={finished ? BANNER.steps : BANNER_WAIT.steps}
        />
      )}
    </div>
  );
}

function StepsMode() {
  const [task, setTask] = useState<TaskId>('long');
  const [run, setRun] = useState(0);

  return (
    <StepsRun
      key={`${task}-${run}`}
      task={task}
      active={run > 0}
      onPick={(id) => {
        setTask(id);
        setRun(0);
      }}
      onStart={() => setRun((r) => r + 1)}
    />
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function PathDriftBoard() {
  const [mode, setMode] = useState<'runs' | 'steps'>('runs');

  /*
   * 高度預算（可用 785）：上方切換 44 + 16 + 主區 641 + 16 + 結論 68（結論列在各模式裡，跑完才亮）。
   * 主區：左邊路線圖面板（內距 32 + 圖例 32 + 4 + 圖 517），右邊 600 寬的控制欄。
   */
  return (
    <div className="flex size-full flex-col gap-4">
      <div className="flex h-11 shrink-0 items-center gap-5">
        <SegmentedSwitch label="示範" options={MODES} value={mode} onChange={setMode} />
        <span className="text-[20px] text-muted">{TEXT.modeNote[mode]}</span>
      </div>
      <div className="min-h-0 flex-1">{mode === 'runs' ? <RunsMode /> : <StepsMode />}</div>
    </div>
  );
}
