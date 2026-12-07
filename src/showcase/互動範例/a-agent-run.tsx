import { useEffect, useState, type CSSProperties } from 'react';
import {
  AiAvatar,
  Badge,
  PillGroup,
  StatusMark,
  Tag,
  TailText,
  MOVE_EASE,
  pillClass,
  prefersReducedMotion,
  type PillOption,
  thinFrame,
  type TagTone,
} from '../../components/demo-kit';

/*
 * AgentRunSimulator：Agent 自己沿著一串站點跑完一份工作，少了某個權限就卡在那一站等你。
 *
 * 用途：「讓 Agent 能執行指令」差在哪裡，用講的沒感覺。這個元件讓學員先選
 * 「Agent 能不能自己執行指令」，再按「開始跑」：
 * - 不能：走到要用終端機的那一站就停下來，下面跳出要你手動做的事，按了才繼續，最後結算你手動了幾分鐘。
 * - 可以：一路跑到底，你只在最後看一眼。
 *
 * 容量：5～8 站（欄寬照站數平分；8 站實測過五套主題）。每站標題約 6 字、產出約 14 個英數字；
 *   說明一行：7 站約 10 字、8 站約 9 字（再長會換行，常常只剩一個字在第二行）；
 *   下面那一條文字最多兩行（約 50 字），手動的按鈕字約 20 字內。
 *
 * 要改的常數：RUN_TASK、RUN_STATIONS、RUN_SEGMENTS，畫面上其他固定的字（按鈕、標籤、下面那一條的句子）在 TEXT。
 * 依賴：只 import demo-kit，不用同資料夾的其他檔案；整個檔案複製過去就能用。
 *
 * 資料怎麼改：
 * - 每一站的 tool 是它用到的工具、result 是走過之後卡片上出現的產出；有 manual 的站代表「Agent 沒有執行指令的權限時，要你自己做」，
 *   manual.minutes 是你自己做大概要花的時間（估算，給學員一個量感）。
 * - seg 是這一站屬於哪一段，站點下面的括號會把連續同一段的站框在一起。
 *
 * 要注意：
 * - tool 寫「終端機」的站才會在「不能執行指令」時卡住，要你手動（有 manual 才算數）。
 * - 系統設定「減少動態效果」時，按「開始跑」直接跳到下一個卡住的站（不一站一站走）。
 */

/* ── 資料 ─────────────────────────────────────────────── */

const RUN_TASK = '修好「購物車是空的就當掉」的 bug，開一個 PR';

type Tool = '讀檔' | '改檔' | '終端機';

interface Station {
  title: string;
  detail: string;
  /** 這一站屬於哪一段（RUN_SEGMENTS 的 key） */
  seg: string;
  tool: Tool;
  /** 這一站做完的產出（走過之後才出現在卡片裡） */
  result: string;
  /** Agent 不能執行指令時，這一站要你自己做 */
  manual?: { why: string; fix: string; did: string; minutes: number };
}

const RUN_STATIONS: Station[] = [
  { title: '讀 issue', detail: '看懂要修的是什麼', seg: 'plan', tool: '讀檔', result: '空購物車按結帳就當掉' },
  { title: '讀相關檔案', detail: 'Cart.tsx 和它的測試', seg: 'plan', tool: '讀檔', result: 'bug 在 Cart.tsx:12' },
  {
    title: '跑測試',
    detail: '先確認測試真的會失敗',
    seg: 'build',
    tool: '終端機',
    result: '1 failed：重現了',
    manual: {
      why: '要執行 npm test，Agent 沒有這個權限。',
      fix: '你自己跑 npm test，把結果貼回來',
      did: '跑測試',
      minutes: 5,
    },
  },
  { title: '修改程式', detail: '空陣列時不再呼叫 map', seg: 'build', tool: '改檔', result: 'Cart.tsx +3 −1' },
  {
    title: '再跑一次測試',
    detail: '確認修好、沒弄壞別的',
    seg: 'build',
    tool: '終端機',
    result: '24 passed',
    manual: {
      why: '又要執行 npm test 確認結果。',
      fix: '再跑一次，把結果貼回來',
      did: '再跑一次測試',
      minutes: 5,
    },
  },
  { title: '檢查 diff', detail: '只改了該改的地方', seg: 'wrap', tool: '讀檔', result: '只動了 1 個檔案' },
  {
    title: '開 PR',
    detail: '寫好說明，送出審查',
    seg: 'wrap',
    tool: '終端機',
    result: 'PR #42 已送出',
    manual: {
      why: '開 PR 要用 git 指令推上去。',
      fix: '你手動推上去、開 PR、貼說明',
      did: '開 PR',
      minutes: 3,
    },
  },
];

const RUN_SEGMENTS: Record<string, { name: string; note: string }> = {
  plan: { name: '規劃', note: '先看懂' },
  build: { name: '實作', note: '動手改、驗證' },
  wrap: { name: '收尾', note: '交出去' },
};

/** 畫面上固定的字。帶參數的是小函式：只改反引號裡的字，${…} 照抄 */
const TEXT = {
  taskTag: '任務',
  question: 'Agent 能不能自己執行指令？',
  options: { no: '不能', yes: '可以' },
  /** 下面那一條：還沒開始、執行中、卡住、跑完 */
  idle: 'Agent 會從讀 issue 一路做到開 PR，看它卡在哪一站。',
  running: (no: number, title: string) => `Agent 正在做第 ${no} 站：${title}`,
  stuck: (no: number, title: string, why: string) => `卡在第 ${no} 站「${title}」：${why}`,
  doneAuto: '一路跑到底，測試、PR 都自己來。你只要在最後看一眼 PR。',
  doneManual: (minutes: number, did: string) =>
    `跑完了，但你手動了 ${minutes} 分鐘：${did}。下一次，全部再來一遍。`,
  /** 頭像旁邊、卡片上方的狀態標籤 */
  waitTag: '等你',
  stuckTag: '需要你手動',
  byYouTag: (minutes: number) => `你手動 ${minutes} 分鐘`,
  autoTag: 'Agent 自己跑',
  /** 卡片下方的產出格：還沒走到時的字 */
  output: '產出',
  outputStuck: '等你手動',
  outputHere: '做這一站中…',
  outputLater: '還沒跑到',
  /** 右下：手動時間與按鈕 */
  timeLabel: '你手動的時間（估算）',
  timeNone: '幾乎不用動手',
  timeMinutes: (minutes: number) => `約 ${minutes} 分鐘`,
  fixButton: (fix: string, minutes: number) => `${fix}（約 ${minutes} 分鐘）`,
  start: '▶ 開始跑',
  runningButton: '執行中…',
  restart: '↻ 重來',
};

/** 一站走多久（毫秒） */
const WALK_MS = 900;

/* ── 狀態 ─────────────────────────────────────────────── */

type RunState = 'idle' | 'running' | 'stuck' | 'done';

interface Sim {
  /** 走到第幾站（-1 是還沒出發） */
  at: number;
  run: RunState;
  /** 你手動做過的站 */
  handled: number[];
}

const START: Sim = { at: -1, run: 'idle', handled: [] };
const LAST = RUN_STATIONS.length - 1;

/** 從 from 往後找：下一個會卡住的站，沒有就是走到底 */
function nextStop(from: number, canRun: boolean): { at: number; run: RunState } {
  for (let i = from + 1; i <= LAST; i++) {
    if (!canRun && RUN_STATIONS[i].manual) return { at: i, run: 'stuck' };
  }
  return { at: LAST, run: 'done' };
}

/** 連續同一段的站併成一組，畫成站點下面的括號 */
const SEG_RUNS = RUN_STATIONS.reduce<{ seg: string; span: number }[]>((runs, station) => {
  const prev = runs[runs.length - 1];
  if (prev?.seg === station.seg) prev.span += 1;
  else runs.push({ seg: station.seg, span: 1 });
  return runs;
}, []);

const ACCESS_OPTIONS: PillOption<'no' | 'yes'>[] = [
  { id: 'no', label: TEXT.options.no },
  { id: 'yes', label: TEXT.options.yes },
];

/** 站數決定欄數：欄寬平分，跟上面頭像一次走一站的距離（100% ÷ 站數）一致 */
const STATION_COLUMNS = { gridTemplateColumns: `repeat(${RUN_STATIONS.length}, minmax(0, 1fr))` };

/** 工具標籤（18px，比 demo-kit 的 Tag 大一號：遠處、4:3 投影機縮小後也看得到）。終端機用 amber 淡底 + 實色邊框，跟讀檔改檔分開 */
const toolLook: Record<Tool, string> = {
  讀檔: `bg-ink-soft ${thinFrame} border-line`,
  改檔: `bg-ink-soft ${thinFrame} border-line`,
  終端機: 'tint-amber border-2 border-amber',
};

/* ── 小零件 ───────────────────────────────────────────── */

/** 線圖的半段：走過的是實心粗線，還沒走的是虛線（形狀本身就是訊號） */
function HalfLine({ side, walked }: { side: 'left' | 'right'; walked: boolean }) {
  return (
    <span
      aria-hidden
      className={`absolute top-1/2 -translate-y-1/2 ${side === 'left' ? 'right-1/2 left-0' : 'right-0 left-1/2'} ${
        walked ? 'h-2 bg-acid' : 'h-0 border-t-[3px] border-dashed border-line'
      }`}
    />
  );
}

/* ── 元件 ─────────────────────────────────────────────── */

export function AgentRunSimulator() {
  const [canRun, setCanRun] = useState(false);
  const [sim, setSim] = useState<Sim>(START);
  const { at, run, handled } = sim;

  // 執行中：每 WALK_MS 往右一站；碰到要手動的站就停下來等你
  useEffect(() => {
    if (run !== 'running') return;
    const timer = window.setTimeout(() => {
      setSim((s) => {
        if (s.at >= LAST) return { ...s, run: 'done' };
        const next = s.at + 1;
        const stuck = !canRun && Boolean(RUN_STATIONS[next].manual);
        return { ...s, at: next, run: stuck ? 'stuck' : 'running' };
      });
    }, WALK_MS);
    return () => window.clearTimeout(timer);
  }, [run, at, canRun]);

  /** 從目前這一站繼續（減少動態效果時直接跳到下一個卡住的地方） */
  const go = (base: Sim) => {
    if (prefersReducedMotion()) {
      setSim({ ...base, ...nextStop(base.at, canRun) });
    } else {
      setSim({ ...base, run: 'running' });
    }
  };

  const choose = (id: 'no' | 'yes') => {
    setCanRun(id === 'yes');
    setSim(START);
  };

  const stuckStation = run === 'stuck' ? RUN_STATIONS[at] : undefined;
  const minutes = handled.reduce((sum, i) => sum + (RUN_STATIONS[i].manual?.minutes ?? 0), 0);
  const walkerAt = Math.max(at, 0);
  const reduced = prefersReducedMotion();
  const walkerStyle: CSSProperties = {
    width: `${100 / RUN_STATIONS.length}%`,
    transform: `translateX(${walkerAt * 100}%)`,
    transition: reduced ? 'none' : `transform ${Math.round(WALK_MS * 0.7)}ms ${MOVE_EASE}`,
  };

  let message: string;
  if (run === 'idle') message = TEXT.idle;
  else if (run === 'running') message = TEXT.running(at + 1, RUN_STATIONS[Math.max(at, 0)].title);
  else if (stuckStation?.manual) message = TEXT.stuck(at + 1, stuckStation.title, stuckStation.manual.why);
  else if (canRun) message = TEXT.doneAuto;
  else
    message = TEXT.doneManual(
      minutes,
      handled.map((i) => RUN_STATIONS[i].manual?.did).join('、'),
    );

  return (
    <div className="flex size-full flex-col gap-5">
      {/* 上：任務 + 權限切換 */}
      <div className="flex h-[76px] shrink-0 items-center gap-4 rounded-2xl border-frame border-line bg-panel px-6">
        <Tag tone="highlight">{TEXT.taskTag}</Tag>
        <p className="min-w-0 flex-1 truncate text-[23px] font-semibold text-paper">{RUN_TASK}</p>
        <span className="shrink-0 text-[20px] text-muted">{TEXT.question}</span>
        <PillGroup
          label={TEXT.question}
          options={ACCESS_OPTIONS}
          value={canRun ? 'yes' : 'no'}
          onChange={choose}
        />
      </div>

      {/* 中：站點 */}
      <div className="flex min-h-0 flex-1 flex-col rounded-2xl border-frame border-line bg-panel px-5 pt-3 pb-4">
        {/* Agent 站在哪一站（一個元素用 transform 平移，欄寬平分所以 translateX(n × 100%) 剛好一站） */}
        <div className="relative h-[84px] shrink-0">
          <div className="absolute inset-y-0 left-0 flex items-end justify-center" style={walkerStyle}>
            <span className="relative flex flex-col items-center">
              <span className={run === 'stuck' || run === 'done' ? '' : 'animate-float'}>
                <AiAvatar size={64} />
              </span>
              {run === 'stuck' && (
                <Tag
                  tone="coral"
                  size="sm"
                  className="animate-bounce-in absolute top-1 left-full ml-1"
                >
                  {TEXT.waitTag}
                </Tag>
              )}
            </span>
          </div>
        </div>

        <ol className="grid min-h-0 flex-1" style={STATION_COLUMNS} aria-label="Agent 的工作站點">
          {RUN_STATIONS.map((station, i) => {
            const passed = i < at || run === 'done';
            const here = i === at && run !== 'done';
            const stuck = here && run === 'stuck';
            const byYou = handled.includes(i);
            let status: { text: string; tone: TagTone } | null = null;
            if (stuck) status = { text: TEXT.stuckTag, tone: 'coral' };
            else if (byYou && station.manual) status = { text: TEXT.byYouTag(station.manual.minutes), tone: 'amber' };
            else if (passed && station.tool === '終端機') status = { text: TEXT.autoTag, tone: 'teal' };

            return (
              <li key={station.title} className="flex min-h-0 flex-col items-center">
                <div className="relative flex h-[64px] w-full shrink-0 items-center justify-center">
                  {i > 0 && <HalfLine side="left" walked={i <= at || run === 'done'} />}
                  {i < LAST && <HalfLine side="right" walked={i < at || run === 'done'} />}
                  <span className="relative">
                    {stuck ? (
                      <Badge size={56} tone="coral" label={`第 ${i + 1} 站卡住了`} className="animate-bounce-in">
                        !
                      </Badge>
                    ) : passed ? (
                      <StatusMark kind="ok" size={56} />
                    ) : (
                      <Badge size={56} tone={here ? 'acid' : 'panel'}>
                        {i + 1}
                      </Badge>
                    )}
                  </span>
                </div>

                <div
                  className={`mx-1.5 mt-3 flex min-h-0 flex-1 flex-col gap-2 self-stretch rounded-2xl border-frame border-line px-4 py-3.5 transition-colors duration-200 ${
                    stuck
                      ? 'tint-coral shadow-[inset_6px_0_0_0_var(--color-coral)]'
                      : here
                        ? 'bg-panel-lift shadow-[inset_6px_0_0_0_var(--color-acid)]'
                        : 'bg-panel'
                  }`}
                >
                  {/* 狀態標籤的位子一直留著，換狀態時下面的字不會跳 */}
                  <span className="flex h-[30px] shrink-0 items-center">
                    {status && (
                      <Tag tone={status.tone} className="animate-bounce-in">
                        {status.text}
                      </Tag>
                    )}
                  </span>
                  <p className="text-[24px] leading-snug font-bold text-paper">{station.title}</p>
                  <p className="text-[19px] leading-snug text-muted">
                    <TailText text={station.detail} limit={6} />
                  </p>
                  {/* 產出：走過之前是虛線格 + 一句現在的狀態，走過之後填上（位子一直留著，版面不跳） */}
                  <span className="mt-auto flex flex-col gap-1.5">
                    <span className="text-[18px] font-semibold text-muted">{TEXT.output}</span>
                    {passed ? (
                      <span className="slide-enter flex h-[72px] shrink-0 items-center rounded-lg bg-code-bg px-3 font-mono text-[18px] leading-snug text-code-text">
                        {station.result}
                      </span>
                    ) : (
                      <span
                        className={`flex h-[72px] shrink-0 items-center rounded-lg border-2 border-dashed border-line-soft px-3 text-[18px] leading-snug ${
                          stuck || here ? 'text-muted' : 'text-faint'
                        }`}
                      >
                        {stuck ? TEXT.outputStuck : here ? TEXT.outputHere : TEXT.outputLater}
                      </span>
                    )}
                  </span>
                  <span
                    className={`inline-flex h-8 items-center self-start rounded-full px-3 text-[18px] leading-none font-bold whitespace-nowrap text-paper ${toolLook[station.tool]}`}
                  >
                    {station.tool === '終端機' ? '>_ ' : ''}
                    {station.tool}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        {/* 括號：連續同一段的站框在一起 */}
        <div className="mt-3 grid shrink-0" style={STATION_COLUMNS} aria-hidden>
          {SEG_RUNS.map((segRun) => (
            <div
              key={segRun.seg}
              className="mx-2 flex flex-col items-center gap-1.5"
              style={{ gridColumn: `span ${segRun.span}` }}
            >
              <span className="h-3 w-full rounded-b-xl border-2 border-t-0 border-line" />
              <span className="text-[19px] text-muted">
                <span className="font-bold text-paper">{RUN_SEGMENTS[segRun.seg].name}</span>
                ・{RUN_SEGMENTS[segRun.seg].note}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 下：現在發生什麼事 + 你要做的事 */}
      <div
        className={`flex h-[104px] shrink-0 items-center gap-5 rounded-2xl border-frame border-line pr-5 pl-7 ${
          stuckStation
            ? 'tint-coral shadow-[inset_6px_0_0_0_var(--color-coral)]'
            : run === 'done'
              ? 'bg-panel-lift shadow-[inset_6px_0_0_0_var(--color-teal)]'
              : 'bg-panel'
        }`}
      >
        <p
          key={`${run}-${at}`}
          aria-live="polite"
          className="slide-enter min-w-0 flex-1 text-[22px] leading-snug font-semibold text-paper"
        >
          <TailText text={message} />
        </p>

        <span className="flex shrink-0 flex-col items-end gap-1 text-[17px] text-muted">
          {TEXT.timeLabel}
          {canRun ? (
            <Tag tone="teal">{TEXT.timeNone}</Tag>
          ) : (
            <Tag tone={minutes > 0 ? 'amber' : 'panel'}>{TEXT.timeMinutes(minutes)}</Tag>
          )}
        </span>

        {run === 'idle' && (
          <button type="button" onClick={() => go(sim)} className={pillClass(true)}>
            {TEXT.start}
          </button>
        )}
        {run === 'running' && (
          <button type="button" disabled className={pillClass(false)}>
            {TEXT.runningButton}
          </button>
        )}
        {stuckStation?.manual && (
          <button
            type="button"
            onClick={() => go({ ...sim, handled: [...handled, at] })}
            className={pillClass(true)}
          >
            {TEXT.fixButton(stuckStation.manual.fix, stuckStation.manual.minutes)}
          </button>
        )}
        {run === 'done' && (
          <button type="button" onClick={() => setSim(START)} className={pillClass(false)}>
            {TEXT.restart}
          </button>
        )}
      </div>
    </div>
  );
}
