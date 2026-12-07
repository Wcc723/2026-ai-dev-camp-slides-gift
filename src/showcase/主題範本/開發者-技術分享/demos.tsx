/**
 * 技術分享範本的互動範例（範本示範的題材寫在 talk-data.ts，換題材不用動這個檔）。
 *
 *   CostCard       第 2 頁：一週花掉的時間（大數字 + 各步驟的分鐘數與長條）
 *   TerminalDemo   第 4 頁：選一個指令 → 逐字打出、逐行輸出，右邊看寫出了什麼檔
 *   SpecMapDemo    第 5 頁：點一段規格 → 標出 AI 照著寫的行、AI 自己補的行
 *   CodeTour       第 7 頁：大字程式碼導覽，點右邊一段說明就標出對應的行
 *   PerfDemo       第 8 頁：改寫前／改寫後的長條圖（每一次 API 呼叫畫成一段）
 *   Takeaways      第 9 頁左欄：帶回去的四件事（2×2 卡片）
 *   QaCard         第 9 頁右欄：謝謝聆聽、程式碼網址（可一鍵複製）
 *
 * 畫面上的每一個字（標題、標籤、按鈕、單位、說明句、aria-label）、數字、程式碼都在 talk-data.ts，
 * 這裡只管怎麼畫，換題材不用動這個檔。共用零件一律從 demo-kit 拿，
 * 顏色只寫 token（bg-panel、text-acid…），換主題會自動換長相。
 *
 * 尺寸預算（舞台像素）：有一行導言的 demo 區約 1824×785。
 * 會換內容的區塊都用固定的欄寬、flex-1 撐滿，換指令、換版本時版面不會跳。
 */
import { useEffect, useState } from 'react';
import { Highlight } from 'prism-react-renderer';
import {
  AppWindow,
  Badge,
  CopyButton,
  FileChip,
  PillGroup,
  ReplayButton,
  SectionLabel,
  SegmentedSwitch,
  StatusMark,
  Tag,
  TailText,
  TermLine,
  TypingDots,
  fadeStyle,
  prefersReducedMotion,
  thinFrame,
  tintBg,
  toneEdge,
  useEntered,
  useTyping,
  MOVE_EASE,
  type PillOption,
} from '../../../components/demo-kit';
import { codeTheme } from './code-theme';
import {
  CHORES,
  CODE_LANGUAGE,
  CODE_TOUR,
  CODE_TOUR_START,
  COMMANDS,
  COST_TEXT,
  KEEP_WORDS,
  NETWORK_STAGE,
  PERF,
  PERF_AXIS_MAX,
  PERF_TEXT,
  PERF_TICKS,
  QA,
  REPORT,
  SPEC_PIECES,
  SPEC_TEXT,
  STAGES,
  SUMMARIZE_TS,
  TAKEAWAYS,
  TAKEAWAYS_TITLE,
  TALK,
  TERMINAL_TEXT,
  TOUR_TEXT,
  type CommandId,
  type DemoCommand,
  type PerfVersion,
  type TermOut,
} from './talk-data';

/* ────────────────────────────────────────────────────────────
 * 共用：程式碼井（第 5、7、8 頁）
 * ──────────────────────────────────────────────────────────── */

/**
 * 一行程式碼的標記：
 *   spec  照我的規格寫的：實線 acid 左框
 *   ai    AI 自己補的：虛線 amber 左框 + 行尾「AI 補的」實心標籤（不只靠顏色分辨）
 *   focus 導覽時正在講的那幾行：實線 acid 左框
 * 三種都墊 code-hl（每套主題都驗過語法色壓在上面 ≥ 4.5:1），存在感靠左框，不靠底色。
 */
type LineMark = 'spec' | 'ai' | 'focus';

const LINE_MARK: Record<LineMark, string> = {
  spec: 'border-solid border-acid bg-code-hl',
  ai: 'border-dashed border-amber bg-code-hl',
  focus: 'border-solid border-acid bg-code-hl',
};

const CODE_SIZE = {
  sm: { text: 'text-[19px] leading-[1.5]', number: 'w-6 text-[16px]' },
  md: { text: 'text-[20px] leading-[1.55]', number: 'w-7 text-[16px]' },
  // 第 7 頁：20 行 × 24px × 1.4 ≈ 672px，有導言時的 demo 區（約 785 高）扣掉標題列還放得下
  lg: { text: 'text-[24px] leading-[1.4]', number: 'w-8 text-[18px]' },
} as const;

/**
 * 跟 CodeBlock 同一套語法色與高亮列，但可以：
 * 1. 從任意行號開始（節錄），2. 每一行各自標 spec／ai／focus，3. 換字級（第 7 頁用 24px 大字）。
 */
function CodeLines({
  code,
  startLine = 1,
  marks = {},
  size = 'md',
  numbers = true,
}: {
  code: string;
  startLine?: number;
  marks?: Readonly<Record<number, LineMark>>;
  size?: keyof typeof CODE_SIZE;
  numbers?: boolean;
}) {
  const look = CODE_SIZE[size];

  return (
    <Highlight theme={codeTheme} code={code} language={CODE_LANGUAGE}>
      {({ className, style, tokens, getLineProps, getTokenProps }) => (
        <pre
          className={`${className} shrink-0 overflow-hidden rounded-xl bg-code-bg py-3 ${look.text}`}
          style={style}
        >
          {tokens.map((line, i) => {
            const lineNumber = startLine + i;
            const mark = marks[lineNumber];
            const lineProps = getLineProps({ line });
            return (
              <div
                key={i}
                {...lineProps}
                className={`${lineProps.className ?? ''} flex items-baseline border-l-[6px] pr-4 pl-3 ${
                  mark ? LINE_MARK[mark] : 'border-transparent'
                }`}
              >
                {numbers && (
                  <span
                    className={`mr-4 inline-block shrink-0 text-right text-faint select-none ${look.number}`}
                  >
                    {lineNumber}
                  </span>
                )}
                <span className="min-w-0">
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </span>
                {mark === 'ai' && (
                  <Tag tone="amber" size="sm" className="ml-auto self-center">
                    {SPEC_TEXT.aiTag}
                  </Tag>
                )}
              </div>
            );
          })}
        </pre>
      )}
    </Highlight>
  );
}

/** 標記的圖例：一小段左框（實線或虛線）+ 說明 */
function Legend({ mark, children }: { mark: LineMark; children: string }) {
  return (
    <span className="flex items-center gap-2.5 whitespace-nowrap">
      <span className={`h-6 border-l-[6px] ${LINE_MARK[mark]}`} aria-hidden />
      {children}
    </span>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 2 頁：一週花掉的時間
 * ──────────────────────────────────────────────────────────── */

/** 最久的那一步畫成滿格，其他步驟照比例畫長條（長條只是輔助，分鐘數寫在右邊） */
const CHORE_MAX = Math.max(...CHORES.map((chore) => chore.minutes));

export function CostCard() {
  return (
    <div className="size-full pr-2 pb-2">
      <section
        aria-label={COST_TEXT.title}
        className="elevate flex size-full flex-col rounded-2xl border-frame border-line bg-panel px-10 pt-9 pb-8"
      >
        <div className="flex items-center gap-4">
          <SectionLabel>{COST_TEXT.title}</SectionLabel>
          {COST_TEXT.tag && (
            <Tag tone="amber" variant="soft" className="ml-auto">
              {COST_TEXT.tag}
            </Tag>
          )}
        </div>

        <p className="mt-5 font-display text-[132px] leading-none font-bold tracking-tight text-coral tabular-nums">
          {COST_TEXT.total}
          <span className="ml-4 text-[40px] tracking-normal text-paper">{COST_TEXT.unit}</span>
        </p>
        <p className="mt-6 text-[32px] font-semibold text-paper">{COST_TEXT.sub}</p>

        {/* 明細接在大數字下面，剩下的高度平均分給每一列：4 項時列距寬一點，6 項時收緊，中間不會空一大段 */}
        <ul className="mt-8 flex min-h-0 flex-1 flex-col justify-evenly border-t border-line-soft">
          {CHORES.map((chore, i) => (
            <li key={i} className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-6 text-[22px]">
                <span className="text-muted">{chore.name}</span>
                <span className="font-mono whitespace-nowrap text-paper tabular-nums">
                  {chore.minutes} {COST_TEXT.itemUnit}
                </span>
              </div>
              <span className="block h-3.5 overflow-hidden rounded-full bg-ink-soft" aria-hidden>
                <span
                  className="block h-full rounded-full bg-coral"
                  style={{ width: `${(chore.minutes / CHORE_MAX) * 100}%` }}
                />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 4 頁：現場 Demo（終端機 + 產出的檔案）
 * ──────────────────────────────────────────────────────────── */

const COMMAND_OPTIONS: readonly PillOption<CommandId>[] = COMMANDS.map((c) => ({
  id: c.id,
  label: <span className="font-mono">{c.label}</span>,
}));

/**
 * 逐行出現：start 變成 true 之後，第 n 行等 lines[n].wait 毫秒才出現。
 * 減少動態效果時一開始就全部出現。要重來就換 key 重新掛載。
 */
function useLineReveal(lines: readonly TermOut[], start: boolean) {
  const [count, setCount] = useState(() =>
    prefersReducedMotion() ? lines.length : 0,
  );
  const wait = lines[count]?.wait ?? 0;

  useEffect(() => {
    if (!start || count >= lines.length) return;
    const timer = window.setTimeout(() => setCount((c) => c + 1), wait);
    return () => window.clearTimeout(timer);
  }, [start, count, lines.length, wait]);

  return count;
}

export function TerminalDemo() {
  const [id, setId] = useState<CommandId>('week');
  const [run, setRun] = useState(0);
  const command = COMMANDS.find((c) => c.id === id) ?? COMMANDS[0];

  // 點同一顆也會重跑一次：現場 Demo 常常需要「再來一次」
  const choose = (next: CommandId) => {
    setId(next);
    setRun((r) => r + 1);
  };

  return (
    <div className="flex size-full min-h-0 flex-col gap-5">
      <div className="flex shrink-0 items-center gap-4">
        <span className="font-mono text-[22px] font-semibold whitespace-nowrap text-paper">
          <span className="text-acid" aria-hidden>
            ${' '}
          </span>
          {TERMINAL_TEXT.program}
        </span>
        <PillGroup
          label={TERMINAL_TEXT.pickLabel}
          options={COMMAND_OPTIONS}
          value={id}
          onChange={choose}
        />
        {TERMINAL_TEXT.note && (
          <span className="ml-auto text-[20px] text-muted">{TERMINAL_TEXT.note}</span>
        )}
      </div>

      {/* key 一換就整組重新掛載：打字、逐行輸出、右邊的預覽都從頭來 */}
      <TerminalRun
        key={`${id}-${run}`}
        command={command}
        onReplay={() => setRun((r) => r + 1)}
      />
    </div>
  );
}

function TerminalRun({
  command,
  onReplay,
}: {
  command: DemoCommand;
  onReplay: () => void;
}) {
  const typing = useTyping(command.command, 45);
  const shown = useLineReveal(command.output, typing.done);
  const finished = typing.done && shown >= command.output.length;

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6">
      <AppWindow
        variant="terminal"
        title={TERMINAL_TEXT.termTitle}
        label={TERMINAL_TEXT.termLabel}
        right={<ReplayButton size="sm" label={TERMINAL_TEXT.replay} onClick={onReplay} />}
        className="h-full"
      >
        <TermLine kind="cmd" caret={!typing.done}>
          {typing.shown}
        </TermLine>
        {command.output.slice(0, shown).map((line, i) => (
          <TermLine
            key={i}
            kind={line.kind}
            className={line.strong ? 'font-semibold' : ''}
          >
            {line.text}
          </TermLine>
        ))}
        {finished && <TermLine kind="cmd" caret />}
      </AppWindow>

      <ReportPreview command={command} finished={finished} />
    </div>
  );
}

function ReportPreview({
  command,
  finished,
}: {
  command: DemoCommand;
  finished: boolean;
}) {
  const written = command.writes && finished;
  const { fileState } = TERMINAL_TEXT;
  const state = written ? fileState.written : command.writes ? fileState.running : fileState.none;

  return (
    <AppWindow
      title={<span className="font-mono">{TERMINAL_TEXT.fileName}</span>}
      label={TERMINAL_TEXT.fileLabel}
      right={
        <Tag tone={written ? 'teal' : 'panel'} size="sm">
          {state}
        </Tag>
      }
      className="h-full"
      bodyClassName="flex min-h-0 flex-1 flex-col p-7"
    >
      {/* 會寫檔的指令還沒跑完時一律顯示「等指令跑完」，不看 idleNote */}
      {written ? <ReportDoc /> : <EmptyPreview note={command.writes ? '' : command.idleNote} />}
    </AppWindow>
  );
}

/** 寫出來的檔案，照 markdown 預覽的樣子畫 */
function ReportDoc() {
  const entered = useEntered();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4" style={fadeStyle(entered, 0, 450)}>
      <div className="mb-1">
        <h4 className="font-display text-[34px] leading-tight font-bold text-paper">
          {TERMINAL_TEXT.docTitle}
        </h4>
        <p className="mt-1.5 text-[19px] text-muted">{TERMINAL_TEXT.docMeta}</p>
      </div>
      {REPORT.map((section, i) => (
        <section
          key={i}
          className={`rounded-xl border-l-[6px] px-5 py-4 ${toneEdge[section.tone]} ${tintBg[section.tone]}`}
        >
          <div className="flex items-center gap-3">
            <h5 className="text-[24px] leading-tight font-bold text-paper">
              {section.name}
            </h5>
            <Tag tone={section.tone} size="sm">
              {section.count} {TERMINAL_TEXT.countUnit}
            </Tag>
          </div>
          <p className="mt-1.5 text-[21px] leading-relaxed text-paper">
            <TailText text={section.summary} keep={KEEP_WORDS} />
          </p>
        </section>
      ))}
    </div>
  );
}

/** 還沒有檔案：跑到一半是「產生中」，--dry-run / --help 則說明為什麼沒寫檔 */
function EmptyPreview({ note }: { note: string }) {
  return (
    <div className="grid flex-1 place-items-center rounded-xl border-2 border-dashed border-line">
      <div className="flex max-w-[480px] flex-col items-center gap-5 text-center">
        {note ? <NoFileGlyph /> : <TypingDots label={TERMINAL_TEXT.fileState.running} />}
        <p className="text-[26px] font-semibold text-paper">
          {note ? TERMINAL_TEXT.noFile : TERMINAL_TEXT.waiting}
        </p>
        {note && (
          <p className="text-[21px] leading-relaxed text-muted">
            <TailText text={note} keep={KEEP_WORDS} />
          </p>
        )}
      </div>
    </div>
  );
}

/** 一張被劃掉的紙（純裝飾，沒有文字） */
function NoFileGlyph() {
  return (
    <svg width={72} height={88} viewBox="0 0 72 88" fill="none" aria-hidden>
      <path
        d="M10 4h36l18 18v58a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z"
        stroke="var(--color-muted)"
        strokeWidth={3}
        strokeDasharray="7 6"
      />
      <path d="M46 4v18h18" stroke="var(--color-muted)" strokeWidth={3} />
      <path d="M20 40h32M20 52h24" stroke="var(--color-faint)" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 5 頁：我寫的規格 ↔ Claude Code 寫的程式
 * ──────────────────────────────────────────────────────────── */

export function SpecMapDemo() {
  const [active, setActive] = useState(0);
  const piece = SPEC_PIECES[active];

  return (
    <div className="grid size-full min-h-0 grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] gap-6">
      <AppWindow
        title={<span className="font-mono">{SPEC_TEXT.specFile}</span>}
        right={<Tag size="sm">{SPEC_TEXT.specTag}</Tag>}
        label={SPEC_TEXT.specLabel}
        className="h-full"
        bodyClassName="flex min-h-0 flex-1 flex-col gap-3.5 p-5"
        footer={
          <span>
            {SPEC_TEXT.footer}
            {SPEC_TEXT.footerNote && (
              <span className="ml-2 text-muted">{SPEC_TEXT.footerNote}</span>
            )}
          </span>
        }
      >
        <p className="text-[19px] text-muted">{SPEC_TEXT.hint}</p>
        {SPEC_PIECES.map((p, i) => {
          const on = i === active;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(i)}
              className={`pressable flex items-start gap-4 rounded-xl border-l-[6px] px-5 py-5 text-left ${thinFrame} border-line ${
                on ? 'tint-acid border-l-acid' : 'border-l-line bg-panel hover:bg-panel-lift'
              }`}
            >
              <Badge size={38} tone={on ? 'acid' : 'panel'} fontSize={19}>
                {i + 1}
              </Badge>
              <span className="min-w-0 text-[24px] leading-snug text-paper">
                <TailText text={p.spec} seps="，、：；" keep={KEEP_WORDS} />
              </span>
            </button>
          );
        })}
      </AppWindow>

      <AppWindow
        title={SPEC_TEXT.codeTitle}
        right={<FileChip name={piece.file} size="sm" />}
        label={SPEC_TEXT.codeLabel}
        className="h-full"
        bodyClassName="flex min-h-0 flex-1 flex-col gap-4 p-5"
      >
        {/* 圖例緊貼在程式碼正上方：看程式的時候不必往下找 */}
        <div className="flex shrink-0 items-center gap-7 text-[19px] text-muted">
          <Legend mark="spec">{SPEC_TEXT.legendSpec}</Legend>
          <Legend mark="ai">{SPEC_TEXT.legendAi}</Legend>
        </div>
        <CodeLines code={piece.code} startLine={piece.startLine} marks={piece.owners} />
        <section className="flex flex-col gap-2.5">
          <SectionLabel>{SPEC_TEXT.addedTitle}</SectionLabel>
          {piece.added.map((add, i) => (
            <div
              key={`${piece.id}-${i}`}
              className="flex items-center gap-4 rounded-xl border-l-[6px] border-l-amber bg-panel-lift py-2 pr-4 pl-4"
            >
              <StatusMark
                kind={add.kind}
                size={32}
                word={SPEC_TEXT.addedWord[add.kind]}
                wordSize={19}
                pop
                delay={120 + i * 140}
              />
              <span className="min-w-0 text-[21px] leading-snug text-paper">
                <TailText text={add.text} keep={KEEP_WORDS} />
              </span>
            </div>
          ))}
        </section>
      </AppWindow>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 7 頁：程式碼導覽（SUMMARIZE_TS）
 * ──────────────────────────────────────────────────────────── */

export function CodeTour() {
  const [active, setActive] = useState(CODE_TOUR_START);
  const [from, to] = CODE_TOUR[active].lines;
  const marks: Record<number, LineMark> = {};
  for (let n = from; n <= to; n += 1) marks[n] = 'focus';

  return (
    <div className="grid size-full min-h-0 grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6">
      <AppWindow
        title={<span className="font-mono">{TOUR_TEXT.file}</span>}
        right={<span className="font-mono">{TOUR_TEXT.language}</span>}
        label={TOUR_TEXT.codeLabel}
        className="h-full"
        bodyClassName="flex-1 justify-center bg-code-bg px-2"
      >
        <CodeLines code={SUMMARIZE_TS} marks={marks} size="lg" />
      </AppWindow>

      <div className="flex min-h-0 flex-col gap-4">
        <SectionLabel>{TOUR_TEXT.hint}</SectionLabel>
        <div
          role="group"
          aria-label={TOUR_TEXT.groupLabel}
          className="flex min-h-0 flex-1 flex-col gap-4"
        >
          {CODE_TOUR.map((note, i) => {
            const on = i === active;
            const [a, b] = note.lines;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(i)}
                className={`pressable flex flex-1 items-center gap-5 rounded-2xl border-l-[6px] px-7 py-6 text-left ${thinFrame} border-line ${
                  on ? 'tint-acid border-l-acid' : 'border-l-line bg-panel hover:bg-panel-lift'
                }`}
              >
                <Badge size={44} tone={on ? 'acid' : 'panel'} fontSize={21}>
                  {i + 1}
                </Badge>
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="text-[19px] text-muted">
                    <span className="font-mono font-semibold text-paper">{note.code}</span>
                    <span className="ml-3">{TOUR_TEXT.lines(a, b)}</span>
                  </span>
                  <span className="text-[28px] leading-snug font-bold text-paper">
                    {note.title}
                  </span>
                  <span className="text-[21px] leading-relaxed text-muted">
                    <TailText text={note.text} keep={KEEP_WORDS} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 8 頁：效能前後對照（示意數字）
 * ──────────────────────────────────────────────────────────── */

const VERSION_OPTIONS: readonly PillOption<PerfVersion>[] = [
  { id: 'before', label: PERF.before.label },
  { id: 'after', label: PERF.after.label },
];

/** 名稱欄 + 長條欄。秒數跟著長條的尾巴走，不另外開一欄 */
const CHART_COLS = 'grid-cols-[180px_minmax(0,1fr)]';
/**
 * 長條欄右邊留給秒數標籤的空間：最長的長條（合計）到軸的盡頭時，
 * 「37.4 秒」（24px 粗體）還放得下。
 */
const AXIS_BOX = 'absolute inset-y-0 left-0 right-[120px]';

const pct = (seconds: number) => `${(seconds / PERF_AXIS_MAX) * 100}%`;
const secondsText = (seconds: number) => seconds.toFixed(1);
/** 換版本時長條與秒數一起伸縮（減少動態效果時直接到位） */
const moveTransition = (property: string) =>
  prefersReducedMotion() ? 'none' : `${property} 700ms ${MOVE_EASE}`;

export function PerfDemo() {
  const [version, setVersion] = useState<PerfVersion>('before');
  const perf = PERF[version];

  return (
    <div className="flex size-full min-h-0 flex-col gap-5">
      <div className="flex shrink-0 items-center gap-4">
        <SegmentedSwitch
          label={PERF_TEXT.switchLabel}
          options={VERSION_OPTIONS}
          value={version}
          onChange={setVersion}
        />
        {PERF_TEXT.tag && (
          <Tag tone="amber" variant="soft">
            {PERF_TEXT.tag}
          </Tag>
        )}
        <span className="ml-auto text-[20px] text-muted">{PERF_TEXT.context}</span>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_540px] gap-6">
        {/* 長條圖 */}
        <section
          aria-label={PERF_TEXT.chartTitle}
          className="flex min-h-0 flex-col gap-3 rounded-2xl border-frame border-line bg-panel px-9 pt-7 pb-6"
        >
          <SectionLabel>{PERF_TEXT.chartTitle}</SectionLabel>
          <div className="relative min-h-0 flex-1">
            {/* 格線：跟長條同一個座標區，每 10 秒一條 */}
            <div
              aria-hidden
              className={`pointer-events-none absolute inset-0 grid ${CHART_COLS} gap-x-6`}
            >
              <div className="relative col-start-2">
                <div className={AXIS_BOX}>
                  {PERF_TICKS.map((t) => (
                    <span
                      key={t}
                      className="absolute inset-y-0 w-px bg-line-soft"
                      style={{ left: t === 0 ? 0 : `calc(${pct(t)} - 1px)` }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="relative flex h-full flex-col justify-between">
              {STAGES.map((stage) => {
                const isAi = stage.id === NETWORK_STAGE;
                return (
                  <div
                    key={stage.id}
                    className={`grid ${CHART_COLS} items-center gap-x-6 ${isAi ? 'h-[140px]' : 'h-[60px]'}`}
                  >
                    <span className="flex flex-col items-start gap-1.5">
                      <span className="text-[22px] font-semibold text-paper">
                        {stage.name}
                      </span>
                      {isAi && (
                        <Tag tone="amber" size="sm">
                          {PERF_TEXT.networkTag}
                        </Tag>
                      )}
                    </span>
                    <div className="relative h-full">
                      <div className={AXIS_BOX}>
                        {isAi ? (
                          <AiRequests key={version} version={version} />
                        ) : (
                          <>
                            <Bar seconds={stage[version]} fill="bg-teal" />
                            <BarLabel seconds={stage[version]} />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* 合計 */}
              <div
                className={`grid ${CHART_COLS} h-[68px] items-center gap-x-6 border-t-2 border-line`}
              >
                <span className="text-[24px] font-bold text-paper">{PERF_TEXT.totalLabel}</span>
                <div className="relative h-full">
                  <div className={AXIS_BOX}>
                    <Bar seconds={perf.total} fill="bg-acid" thick />
                    <BarLabel seconds={perf.total} strong />
                  </div>
                </div>
              </div>

              {/* 橫軸刻度 */}
              <div className={`grid ${CHART_COLS} h-7 gap-x-6`} aria-hidden>
                <div className="relative col-start-2">
                  <div className={AXIS_BOX}>
                    {PERF_TICKS.map((t, i) => (
                      <span
                        key={t}
                        className={`absolute top-0 font-mono text-[16px] whitespace-nowrap text-faint ${
                          i === 0 ? '' : i === PERF_TICKS.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
                        }`}
                        style={{ left: pct(t) }}
                      >
                        {i === PERF_TICKS.length - 1 ? `${t} ${PERF_TEXT.unit}` : t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 右欄：總時間、呼叫次數、改了哪幾行 */}
        <aside className="flex min-h-0 flex-col gap-5">
          <div className="flex flex-1 flex-col justify-center gap-3 rounded-2xl border-frame border-line bg-panel px-8 py-6">
            <SectionLabel>{PERF_TEXT.runTitle}</SectionLabel>
            <p
              key={version}
              className="animate-value-drop self-start font-display text-[96px] leading-none font-bold text-acid tabular-nums"
            >
              {secondsText(perf.total)}
              <span className="ml-3 text-[36px] text-paper">{PERF_TEXT.unit}</span>
            </p>
            <div>
              <Tag tone={version === 'before' ? 'coral' : 'acid'}>{perf.badge}</Tag>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-center gap-2 rounded-2xl border-frame border-line bg-panel px-8 py-6">
            <SectionLabel>{PERF_TEXT.callsTitle}</SectionLabel>
            <p className="font-display text-[44px] leading-tight font-bold text-paper tabular-nums">
              {perf.calls} {PERF_TEXT.callsUnit}
            </p>
            <p className="text-[22px] leading-relaxed text-muted">
              <TailText text={perf.how} keep={KEEP_WORDS} />
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-center gap-3 rounded-2xl border-frame border-line bg-panel px-8 py-6">
            <SectionLabel>{perf.where}</SectionLabel>
            <CodeLines code={perf.snippet} size="sm" numbers={false} />
          </div>
        </aside>
      </div>
    </div>
  );
}

/** 一根長條：寬度跟著秒數走，換版本時用 transition 伸縮 */
function Bar({
  seconds,
  fill,
  thick = false,
}: {
  seconds: number;
  fill: string;
  thick?: boolean;
}) {
  return (
    <span
      className={`absolute top-1/2 left-0 -translate-y-1/2 rounded-md ${fill} ${thick ? 'h-10' : 'h-8'}`}
      style={{
        // 0.1 秒在 40 秒的軸上不到 3px，給個最小寬度讓它看得到
        width: `max(8px, ${pct(seconds)})`,
        transition: moveTransition('width'),
      }}
    />
  );
}

/** 秒數標籤：貼在長條尾巴右邊 12px，眼睛不必橫跨整張圖去對 */
function BarLabel({ seconds, strong = false }: { seconds: number; strong?: boolean }) {
  return (
    <span
      className={`absolute top-1/2 -translate-y-1/2 pl-3 font-mono whitespace-nowrap tabular-nums ${
        strong ? 'text-[24px] font-bold text-acid' : 'text-[22px] text-paper'
      }`}
      style={{ left: `max(8px, ${pct(seconds)})`, transition: moveTransition('left') }}
    >
      {secondsText(seconds)} {PERF_TEXT.unit}
    </span>
  );
}

/**
 * 連網路那一列（NETWORK_STAGE）：每一段是一次 API 呼叫。
 * 改寫前一段接一段（依序長出來，看得出「一個等完才送下一個」）；
 * 改寫後三條同時從 0 秒開始長（看得出「同時送出」）。key 換版本就重新長一次。
 */
function AiRequests({ version }: { version: PerfVersion }) {
  const entered = useEntered();
  const reduced = prefersReducedMotion();
  const { requests, requestNames, requestsNote } = PERF[version];

  const grow = (delay: number, ms: number) => ({
    transform: entered ? 'scaleX(1)' : 'scaleX(0)',
    transformOrigin: 'left center',
    transition: reduced ? 'none' : `transform ${ms}ms ease-out ${delay}ms`,
  });

  if (version === 'before') {
    const starts = requests.map((_, i) =>
      requests.slice(0, i).reduce((sum, s) => sum + s, 0),
    );
    const total = requests.reduce((sum, s) => sum + s, 0);
    return (
      <div className="absolute inset-0 flex flex-col justify-center gap-2.5">
        <div className="relative h-9">
          {requests.map((seconds, i) => (
            <span
              key={i}
              className="absolute inset-y-0 rounded-[3px] bg-amber"
              style={{
                left: pct(starts[i]),
                width: `calc(${pct(seconds)} - 3px)`,
                ...grow(i * 45, 200),
              }}
            />
          ))}
          <BarLabel seconds={total} />
        </div>
        <span className="text-[19px] text-muted">{requestsNote}</span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2">
      {requests.map((seconds, i) => (
        <div key={i} className="relative h-7">
          <span
            className="absolute inset-y-0 left-0 rounded-[3px] bg-amber"
            style={{ width: pct(seconds), ...grow(0, 900) }}
          />
          <span
            className="absolute top-1/2 -translate-y-1/2 pl-3 text-[19px] whitespace-nowrap text-paper"
            style={{ left: pct(seconds) }}
          >
            {requestNames[i] && <span className="mr-2">{requestNames[i]}</span>}
            <span className="font-mono tabular-nums">
              {secondsText(seconds)} {PERF_TEXT.unit}
            </span>
          </span>
        </div>
      ))}
      <span className="mt-0.5 text-[19px] text-muted">{requestsNote}</span>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 9 頁：帶回去的四件事（split 左欄）
 * ──────────────────────────────────────────────────────────── */

export function Takeaways() {
  return (
    <div className="flex size-full min-h-0 flex-col gap-6">
      <h3 className="shrink-0 font-display text-[40px] font-bold tracking-tight text-paper">
        {TAKEAWAYS_TITLE}
      </h3>
      <ol className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-5 pr-2 pb-2">
        {TAKEAWAYS.map((item, i) => (
          <li
            key={i}
            className="elevate-sm flex flex-col justify-center rounded-2xl border-frame border-t-[6px] border-line border-t-acid bg-panel px-8 py-7"
          >
            <span className="font-display text-[44px] leading-none font-bold text-acid tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <p className="mt-6 text-[32px] leading-snug font-bold text-paper">
              <TailText text={item.text} keep={KEEP_WORDS} />
            </p>
            <p className="mt-3 text-[22px] leading-relaxed text-muted">
              <TailText text={item.note} seps="，、：；" limit={14} keep={KEEP_WORDS} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * 第 9 頁：Q&A 卡（放在 split 的右欄）
 * ──────────────────────────────────────────────────────────── */

export function QaCard() {
  return (
    <div className="flex size-full flex-col justify-center gap-9 rounded-2xl border-frame border-line bg-panel px-12 py-10">
      <div>
        <p className="kicker-prefix font-display text-[26px] font-semibold tracking-[0.16em] text-acid">
          {QA.kicker}
        </p>
        <h3 className="mt-3 font-display text-[76px] leading-[1.1] font-bold tracking-tight text-paper">
          {QA.thanks}
        </h3>
        <p className="mt-4 text-[24px] leading-relaxed text-muted">{QA.invite}</p>
      </div>

      <div className="flex items-center gap-4">
        <Badge size={60} fontSize={26}>
          {TALK.speaker.slice(0, 1)}
        </Badge>
        <div className="min-w-0">
          <p className="text-[26px] font-bold text-paper">{TALK.speaker}</p>
          {TALK.handle && <p className="font-mono text-[19px] text-muted">{TALK.handle}</p>}
        </div>
      </div>

      {/*
       * 聽眾要抄的網址：大字、不截斷（太長就換行，不會被藏起來）。
       * TALK.repo 是空字串時整塊不顯示（小標、網址、複製鈕一起拿掉），其他內容照樣置中。
       */}
      {TALK.repo && (
        <div className="flex flex-col items-start gap-3 rounded-xl bg-code-bg px-6 py-5">
          <p className="text-[18px] text-code-comment">{QA.repoLabel}</p>
          <p className="font-mono text-[28px] leading-snug font-semibold break-all text-code-text">
            {TALK.repo}
          </p>
          <CopyButton text={TALK.repo} what={QA.copyWhat} size="sm" />
        </div>
      )}
    </div>
  );
}
