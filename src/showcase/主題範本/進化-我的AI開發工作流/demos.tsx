/**
 * 這份簡報的互動頁。畫面上的字（包括按鈕、標籤、單位、aria-label）都在 demo-data.ts，
 * 這裡只管排版：換題材時不用改這個檔案。
 *
 * 零件全部來自 demo-kit（src/components/demo-kit），只用主題 token：
 * 換主題（slides.ts 的 slideTheme，或網址加 ?theme=dev）畫面會自動跟著換。
 *
 * 版面預算：每一頁都有一行導言，所以範例可用約 1824 × 785（舞台像素）。
 * 這幾個範例都用 bare（不要外框面板），自己排卡片，舞台的方格底紋會從縫隙透出來。
 * 最外層留 pr-1.5 pb-1.5：「輕鬆」主題的硬邊陰影往右下伸 3px，貼邊會被裁掉。
 *
 * 新出現的一整段（終端機的輸出、AI 的回覆）用 slide-enter 進場：跟翻頁同一個動畫，
 * 會跟著主題變，減少動態效果時不播。不要用 animate-bounce-in，它會放大到 1.15 倍，
 * 只適合小徽章；寬的東西一放大就撐出容器。
 */
import { Fragment, useState } from 'react';
import {
  AiBubble,
  AppWindow,
  Badge,
  CopyButton,
  FileChip,
  FileTile,
  KeepNames,
  PhaseBar,
  PillGroup,
  SectionLabel,
  StatusMark,
  Tag,
  TailText,
  TermLine,
  Verdict,
  pillClass,
  solidBg,
  solidFrame,
  statusLook,
  thinFrame,
  toneEdge,
  type AskChoice,
  type Tone,
} from '../../../components/demo-kit';
import { useAgentRun } from './agent-run';
import {
  ASPECT_WORD,
  BEFORE_AFTER,
  BEFORE_AFTER_HEADINGS,
  CHANGE_FILES,
  CHANGE_LOOK,
  CHANGE_TITLE,
  CHECK_DONE,
  CHECK_ITEMS,
  CHECK_TEXT,
  PROMPT_ASPECTS,
  PROMPT_LEVELS,
  PROMPT_TEXT,
  RESULTS,
  RESULTS_COLUMNS,
  RESULTS_NOTE,
  RUN_ANSWER,
  RUN_ASK,
  RUN_DECLINED,
  RUN_DONE,
  RUN_EDITS,
  RUN_FILES,
  RUN_GATE,
  RUN_GATE_LABEL,
  RUN_PLAN,
  RUN_READING,
  RUN_REQUEST,
  RUN_STEPS,
  RUN_TEST_CMD,
  RUN_TEST_RESULT,
  RUN_TEXT,
  type PromptLevelId,
} from './demo-data';

/* ── 第 2 頁：以前 vs 現在 ───────────────────────────────── */

/** 欄標題：實心膠囊 + 一句話 */
function ColumnHeading({
  tone,
  word,
  children,
}: {
  tone: Tone;
  word: string;
  children: string;
}) {
  return (
    <h3 className="flex items-center gap-4 font-display text-[36px] leading-none font-bold text-paper">
      <span
        className={`inline-flex h-12 items-center rounded-full px-5 text-[24px] text-on-accent ${solidBg[tone]}`}
      >
        {word}
      </span>
      {children}
    </h3>
  );
}

/** 一張「以前／現在」卡片 */
function PairCard({
  kind,
  text,
  note,
}: {
  kind: 'no' | 'ok';
  text: string;
  note: string;
}) {
  const after = kind === 'ok';
  return (
    <div
      className={`flex min-h-0 items-center gap-6 rounded-2xl border-frame border-l-[6px] border-line px-7 ${
        after ? 'elevate-sm tint-teal border-l-teal' : 'border-l-coral bg-panel'
      }`}
    >
      <StatusMark kind={kind} size={48} />
      <div className="min-w-0">
        <p className="text-[28px] leading-snug font-bold text-paper">
          <KeepNames text={text} />
        </p>
        <p className="mt-1.5 text-[22px] leading-snug text-muted">
          <KeepNames text={note} />
        </p>
      </div>
    </div>
  );
}

/** 以前的痛點 → 現在的做法，一列一組 */
export function BeforeAfterDemo() {
  return (
    <div
      className="grid size-full grid-cols-[1fr_72px_1fr] gap-x-4 gap-y-4 pr-1.5 pb-1.5"
      style={{
        gridTemplateRows: `auto repeat(${BEFORE_AFTER.length}, minmax(0, 1fr))`,
      }}
    >
      <ColumnHeading tone="coral" word={BEFORE_AFTER_HEADINGS.before.word}>
        {BEFORE_AFTER_HEADINGS.before.text}
      </ColumnHeading>
      <span aria-hidden />
      <ColumnHeading tone="teal" word={BEFORE_AFTER_HEADINGS.after.word}>
        {BEFORE_AFTER_HEADINGS.after.text}
      </ColumnHeading>

      {BEFORE_AFTER.map((pair) => (
        <Fragment key={pair.before.text}>
          <PairCard kind="no" {...pair.before} />
          <span className="grid place-items-center" aria-hidden>
            <svg
              viewBox="0 0 48 48"
              width={48}
              height={48}
              fill="none"
              stroke="var(--color-muted)"
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M8 24 H38 M28 13 L39 24 L28 35" />
            </svg>
          </span>
          <PairCard kind="ok" {...pair.after} />
        </Fragment>
      ))}
    </div>
  );
}

/* ── 第 4 頁：提示詞前後對照 ─────────────────────────────── */

const LEVEL_OPTIONS = PROMPT_LEVELS.map((level) => ({
  id: level.id,
  label: level.label,
  note: level.note,
}));

/**
 * 提示詞卡片（可以複製）。這一版新加的行有兩個記號：
 * 行首一顆實心的「＋」，加上 highlight 底色。
 * 只靠底色不夠：淡色底在投影機上會被吃掉，台下就分不出哪幾行是新的。
 */
function LevelPromptCard({
  text,
  marks,
}: {
  text: string;
  marks: readonly number[];
}) {
  return (
    <div className="elevate-sm flex h-[372px] shrink-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6">
      <div className="flex shrink-0 items-center gap-3">
        <span
          className={`inline-flex h-9 items-center rounded-full bg-highlight px-4 text-[19px] font-bold whitespace-nowrap text-paper ${thinFrame} border-line`}
        >
          {PROMPT_TEXT.cardLabel}
        </span>
        <span className="text-[18px] text-muted">{PROMPT_TEXT.cardWhere}</span>
        <CopyButton text={text} what={PROMPT_TEXT.copyWhat} className="ml-auto" />
      </div>
      <div className="text-[25px] leading-[1.75] text-paper">
        {text.split('\n').map((line, i) => {
          const added = marks.includes(i);
          return (
            <p key={i} className="flex items-start gap-3">
              <span className="flex h-[1lh] w-8 shrink-0 items-center">
                {added && (
                  <span
                    role="img"
                    aria-label={PROMPT_TEXT.addedMark}
                    className={`grid size-8 place-items-center rounded-lg bg-acid text-on-accent ${solidFrame} border-line`}
                  >
                    <svg viewBox="0 0 20 20" width={18} height={18} aria-hidden>
                      <path
                        d="M10 3 V17 M3 10 H17"
                        stroke="currentColor"
                        strokeWidth={3.5}
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span
                  className={`rounded-md px-1 box-decoration-clone transition-colors duration-300 ${
                    added ? 'bg-highlight' : ''
                  }`}
                >
                  {line}
                </span>
              </span>
            </p>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 左邊是提示詞（可以複製）和 AI 的第一句回覆，右邊對照四件事 AI 是照做還是自己猜。
 * 切換三個版本，看要猜的地方從 4 處變成 0 處。
 */
export function PromptCompareDemo() {
  const [levelId, setLevelId] = useState<PromptLevelId>('vague');
  const level =
    PROMPT_LEVELS.find((item) => item.id === levelId) ?? PROMPT_LEVELS[0];
  const guesses = level.aspects.filter((aspect) => aspect.kind !== 'ok').length;

  return (
    <div className="flex size-full flex-col gap-6 pr-1.5 pb-1.5">
      <div className="flex h-14 shrink-0 items-center gap-5">
        <span className="text-[22px] font-bold text-paper">
          {PROMPT_TEXT.switchLead}
        </span>
        <PillGroup
          label={PROMPT_TEXT.switchName}
          options={LEVEL_OPTIONS}
          value={levelId}
          onChange={setLevelId}
        />
        <p className="ml-auto flex items-baseline gap-3 text-[22px] text-muted">
          {PROMPT_TEXT.countLead}
          <span
            key={level.id}
            className="animate-value-drop inline-block font-display text-[56px] leading-none font-bold text-paper tabular-nums"
          >
            {guesses}
          </span>
          {PROMPT_TEXT.countUnit}
        </p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
        <div className="flex min-h-0 flex-col gap-6">
          <LevelPromptCard text={level.prompt} marks={level.marks} />
          <section
            aria-label={PROMPT_TEXT.replyTitle}
            className="elevate-sm flex min-h-0 flex-1 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6"
          >
            <SectionLabel>{PROMPT_TEXT.replyTitle}</SectionLabel>
            <div className="flex flex-1 items-center">
              <AiBubble key={level.id} className="slide-enter">
                <TailText text={level.reply} />
              </AiBubble>
            </div>
          </section>
        </div>

        <section
          aria-label={PROMPT_TEXT.aspectsTitle}
          className="elevate-sm flex min-h-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6"
        >
          <SectionLabel>{PROMPT_TEXT.aspectsTitle}</SectionLabel>

          <ul className="grid min-h-0 flex-1 auto-rows-fr gap-3">
            {PROMPT_ASPECTS.map((aspect, i) => {
              const result = level.aspects[i];
              return (
                <li
                  key={aspect}
                  className={`flex min-h-0 items-center gap-5 rounded-xl border-l-[6px] bg-panel-lift px-5 ${
                    toneEdge[statusLook[result.kind].tone]
                  }`}
                >
                  <span className="w-[124px] shrink-0 text-[22px] font-bold text-paper">
                    {aspect}
                  </span>
                  <StatusMark
                    key={`${level.id}-${aspect}`}
                    kind={result.kind}
                    word={ASPECT_WORD[result.kind]}
                    size={40}
                    pop
                    delay={i * 90}
                    className="w-[176px]"
                  />
                  <span className="min-w-0 flex-1 text-[21px] leading-snug text-muted">
                    <TailText text={result.text} />
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="flex h-[60px] shrink-0 items-center">
            <Verdict key={level.id} kind={level.verdict.kind} delay={300}>
              {level.verdict.text}
            </Verdict>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ── 第 5 頁：實作，關卡在我 ─────────────────────────────── */

const RUN_PHASE_NAMES = RUN_STEPS.map((step) => step.name);

/** 「現在」卡片裡的一列：誰 + 在做什麼 */
function RoleLine({
  who,
  tone,
  children,
}: {
  who: string;
  tone: Tone;
  children: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span
        className={`inline-flex h-11 w-[64px] shrink-0 items-center justify-center rounded-full text-[20px] font-bold text-on-accent ${solidBg[tone]}`}
      >
        {who}
      </span>
      <p className="min-w-0 text-[26px] leading-snug font-bold text-paper">
        <TailText text={children} />
      </p>
    </div>
  );
}

/**
 * 終端機裡的關卡。整頁的高潮是「AI 停下來等我」，所以這張卡片做得比一般的 AskCard 大：
 * 問題 28px、按鈕高 56px，後排也看得出現在卡在一道關卡上。
 * 按下去之後收成一行紀錄（跟真的 Claude Code 一樣，問過的問題會留一行你的回答），
 * 讓出空間給後面的改檔與測試輸出。
 */
function GateCard({
  choice,
  onChoose,
}: {
  choice: AskChoice | null;
  onChoose: (next: AskChoice) => void;
}) {
  if (choice) {
    return (
      <p
        className={`flex items-center gap-3 self-start rounded-xl border-l-[6px] border-l-amber bg-panel px-5 py-2.5 font-sans text-[21px] font-bold text-paper ${thinFrame} border-line`}
      >
        <StatusMark kind={choice === 'yes' ? 'ok' : 'no'} size={30} />
        {RUN_ANSWER[choice]}
      </p>
    );
  }

  return (
    <div
      role="group"
      aria-label={RUN_ASK}
      className={`flex max-w-[780px] flex-col gap-4 self-start rounded-2xl border-l-[6px] border-l-amber bg-panel px-7 py-5 font-sans ${thinFrame} border-line`}
    >
      <p className="flex items-center gap-3 text-[22px] font-bold text-amber">
        <Badge tone="amber" size={40} fontSize={26}>
          !
        </Badge>
        {RUN_TEXT.gateTitle}
      </p>
      <p className="text-[28px] leading-snug font-bold text-paper">{RUN_ASK}</p>
      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => onChoose('yes')}
          className={`pressable inline-flex h-14 items-center rounded-full bg-acid px-9 text-[24px] font-bold text-on-accent ${solidFrame} border-line`}
        >
          {RUN_TEXT.yes}
        </button>
        <button
          type="button"
          onClick={() => onChoose('no')}
          className={`pressable inline-flex h-14 items-center rounded-full bg-panel px-9 text-[24px] font-bold text-paper hover:bg-panel-lift ${thinFrame} border-line`}
        >
          {RUN_TEXT.no}
        </button>
      </div>
    </div>
  );
}

/**
 * 左邊是 Claude Code 的終端機，一格一格往下播；播到「等我確認」會停住，
 * 要按「允許」才繼續改檔、跑測試。按「先不要」就停在那裡，一個檔案都不動。
 * 停住的那一刻，右下的卡片也換成關卡的樣子（琥珀色底 + 左粗條），對回第 3 頁的圖解。
 */
export function AgentRunDemo() {
  const { frame, choice, run, choose, go, replay } = useAgentRun();
  const declined = choice === 'no';
  const waiting = frame === RUN_GATE && choice === null;
  const last = frame === RUN_STEPS.length - 1;
  const now = declined ? RUN_DECLINED : RUN_STEPS[frame];

  return (
    <div className="flex size-full flex-col gap-6 pr-1.5 pb-1.5">
      <PhaseBar
        phases={RUN_PHASE_NAMES}
        phase={frame}
        onGo={go}
        onReplay={replay}
        label={RUN_TEXT.phasesName}
        lead={
          <Tag tone="highlight" className="mr-2">
            {RUN_TEXT.example}
          </Tag>
        }
      />

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_680px] gap-6">
        <AppWindow
          variant="terminal"
          title={RUN_TEXT.windowTitle}
          right={RUN_TEXT.windowRight}
          label={RUN_TEXT.windowName}
          className="h-full"
        >
          <Fragment key={run}>
            <TermLine kind="cmd">{RUN_TEXT.launch}</TermLine>
            <TermLine kind="cmd" prompt=">" className="mt-2">
              {RUN_REQUEST}
            </TermLine>
            <TermLine kind="dim">{RUN_READING}</TermLine>

            {frame >= 1 && (
              <div className="slide-enter mt-4">
                <TermLine>{RUN_TEXT.planTitle}</TermLine>
                {RUN_PLAN.map((line) => (
                  <TermLine key={line} className="pl-6">
                    {line}
                  </TermLine>
                ))}
              </div>
            )}

            {frame >= RUN_GATE && (
              <div className="slide-enter mt-5 flex flex-col">
                <GateCard choice={choice} onChoose={choose} />
              </div>
            )}

            {waiting && (
              <TermLine kind="dim" caret className="mt-3">
                {RUN_TEXT.waiting}
              </TermLine>
            )}
            {declined && (
              <TermLine className="slide-enter mt-3">
                {RUN_DECLINED.reply}
              </TermLine>
            )}

            {frame > RUN_GATE && (
              <div className="slide-enter mt-4">
                {RUN_EDITS.map((line) => (
                  <TermLine key={line} kind="ok">
                    {line}
                  </TermLine>
                ))}
              </div>
            )}

            {last && (
              <div className="slide-enter mt-4">
                <TermLine kind="cmd">{RUN_TEST_CMD}</TermLine>
                <TermLine kind="ok">{RUN_TEST_RESULT}</TermLine>
              </div>
            )}
          </Fragment>
        </AppWindow>

        <div className="flex min-h-0 flex-col gap-6">
          <section
            aria-label={RUN_TEXT.filesTitle}
            className="elevate-sm flex shrink-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6"
          >
            <SectionLabel>{RUN_TEXT.filesTitle}</SectionLabel>
            {/* 方塊加寬到 150：ExpenseList.tsx 這種檔名才不會把副檔名擠到第二行 */}
            <div className="flex justify-between">
              {RUN_FILES.map((file) => {
                const state = file.states[frame];
                return state ? (
                  <FileTile
                    key={file.name}
                    name={file.name}
                    state={state}
                    width={150}
                  />
                ) : (
                  <div
                    key={file.name}
                    className="grid w-[150px] shrink-0 place-items-center rounded-xl border-2 border-dashed border-line text-[17px] text-muted"
                  >
                    {RUN_TEXT.fileMissing}
                  </div>
                );
              })}
            </div>
          </section>

          <section
            aria-label={RUN_TEXT.nowTitle}
            aria-live="polite"
            className={`elevate-sm flex min-h-0 flex-1 flex-col gap-5 rounded-2xl border-frame border-line p-6 ${
              waiting ? 'border-l-[6px] border-l-amber tint-amber' : 'bg-panel'
            }`}
          >
            {/* 標題列固定高度：換成關卡標題時，下面的字不會跳 */}
            <div className="flex h-10 shrink-0 items-center">
              {waiting ? (
                <p className="flex items-center gap-3 text-[24px] font-bold text-paper">
                  <StatusMark kind="ask" size={36} />
                  {RUN_GATE_LABEL}
                </p>
              ) : (
                <SectionLabel>{RUN_TEXT.nowTitle}</SectionLabel>
              )}
            </div>
            <RoleLine who={RUN_TEXT.ai} tone="violet">
              {now.ai}
            </RoleLine>
            <RoleLine who={RUN_TEXT.me} tone="acid">
              {now.me}
            </RoleLine>
            <div className="mt-auto flex h-[60px] shrink-0 items-center">
              {last && <Verdict kind="ok">{RUN_DONE}</Verdict>}
              {declined && <Verdict kind="ask">{RUN_DECLINED.verdict}</Verdict>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ── 第 6 頁：交付前檢查 ─────────────────────────────────── */

const RING_SIZE = 200;
const RING_STROKE = 18;
const RING_R = (RING_SIZE - RING_STROKE) / 2;
const RING_C = 2 * Math.PI * RING_R;

/** 進度環：n／total，數字是 HTML 疊在中間（對比照一般文字量） */
function ProgressRing({ value, total }: { value: number; total: number }) {
  const done = value === total;
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: RING_SIZE, height: RING_SIZE }}
    >
      <svg
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        width={RING_SIZE}
        height={RING_SIZE}
        className="absolute inset-0 -rotate-90"
        aria-hidden
      >
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_R}
          fill="none"
          stroke="var(--color-line-soft)"
          strokeWidth={RING_STROKE}
        />
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_R}
          fill="none"
          stroke={done ? 'var(--color-teal)' : 'var(--color-acid)'}
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={`${(RING_C * value) / total} ${RING_C}`}
          // 0 項時不畫：圓頭線帽在長度 0 時還是會留一個點
          opacity={value === 0 ? 0 : 1}
          className="transition-[stroke-dasharray] duration-500 motion-reduce:transition-none"
        />
      </svg>
      <p className="relative text-center leading-none">
        <span className="font-display text-[64px] font-bold text-paper tabular-nums">
          {value}
        </span>
        <span className="font-display text-[28px] font-bold text-muted">
          ／{total}
        </span>
        <span className="mt-2 block text-[19px] text-muted">
          {CHECK_TEXT.ringUnit}
        </span>
      </p>
    </div>
  );
}

/**
 * 一項一項點，全部勾完右下角才出現結論。右邊是這次的改動，進度環與狀態跟著清單變。
 * 結論只講一次（右下角），進度只算一次（圓環），左邊只管勾。
 */
export function ShipChecklistDemo() {
  const [checked, setChecked] = useState<readonly number[]>([]);
  const total = CHECK_ITEMS.length;
  const left = total - checked.length;
  const done = left === 0;

  const toggle = (index: number) =>
    setChecked((current) =>
      current.includes(index)
        ? current.filter((n) => n !== index)
        : [...current, index],
    );

  return (
    <div className="grid size-full grid-cols-[1fr_600px] gap-6 pr-1.5 pb-1.5">
      <div className="flex min-h-0 flex-col gap-4">
        <ul className="grid min-h-0 flex-1 auto-rows-fr gap-3">
          {CHECK_ITEMS.map((item, i) => {
            const on = checked.includes(i);
            return (
              <li key={item.title} className="min-h-0">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(i)}
                  className={`pressable flex size-full items-center gap-5 rounded-2xl border-frame border-l-[6px] border-line px-6 text-left ${
                    on
                      ? 'tint-teal border-l-teal'
                      : 'border-l-line bg-panel hover:bg-panel-lift'
                  }`}
                >
                  {on ? (
                    <StatusMark kind="ok" size={44} pop />
                  ) : (
                    <span
                      aria-hidden
                      className="size-11 shrink-0 rounded-full border-[3px] border-line bg-panel"
                    />
                  )}
                  <span className="w-[290px] shrink-0 text-[26px] leading-snug font-bold text-paper">
                    {item.title}
                  </span>
                  <span className="min-w-0 flex-1 text-[21px] leading-snug text-muted">
                    <TailText text={item.detail} keep={CHECK_TEXT.noBreak} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* 結論只放右下角一個地方；這裡只留操作提示與「重新勾選」 */}
        <div className="flex h-[60px] shrink-0 items-center gap-5">
          <p className="text-[21px] text-muted">{CHECK_TEXT.hint}</p>
          {checked.length > 0 && (
            <button
              type="button"
              onClick={() => setChecked([])}
              className={`${pillClass(false)} ml-auto`}
            >
              {CHECK_TEXT.reset}
            </button>
          )}
        </div>
      </div>

      <aside
        aria-label={CHECK_TEXT.changesTitle}
        className="elevate flex min-h-0 flex-col gap-5 rounded-2xl border-frame border-line bg-panel p-7"
      >
        <SectionLabel>{CHECK_TEXT.changesTitle}</SectionLabel>
        <p className="text-[26px] leading-snug font-bold text-paper">
          {CHANGE_TITLE}
        </p>
        <ul className="flex flex-col gap-3">
          {CHANGE_FILES.map((file) => (
            <li key={file.name} className="flex items-center gap-3">
              <FileChip
                name={file.name}
                note={
                  <Tag tone={CHANGE_LOOK[file.kind].tone} size="sm">
                    {CHANGE_LOOK[file.kind].word}
                  </Tag>
                }
              />
              <span className="ml-auto font-mono text-[19px] text-muted">
                {file.lines}
              </span>
            </li>
          ))}
        </ul>

        <div className="grid min-h-0 flex-1 place-items-center">
          <ProgressRing value={checked.length} total={total} />
        </div>

        <div
          role="status"
          className={`flex shrink-0 items-center gap-4 rounded-xl border-l-[6px] px-5 py-5 ${
            done ? 'tint-teal border-l-teal' : 'tint-amber border-l-amber'
          }`}
        >
          <StatusMark key={String(done)} kind={done ? 'ok' : 'ask'} size={52} pop />
          <p className="text-[24px] leading-snug font-bold text-paper">
            {done ? CHECK_DONE : CHECK_TEXT.left(left)}
          </p>
        </div>
      </aside>
    </div>
  );
}

/* ── 第 8 頁：成果 ───────────────────────────────────────── */

/** 前後對照的欄寬：工作／導入前／箭頭／導入後／差在哪 */
const RESULT_COLS = 'grid-cols-[360px_220px_64px_250px_1fr]';

/**
 * 導入前後的對照。導入前畫一條刪除線，導入後放大加粗，中間一個箭頭：
 * 一眼看出「從多少變成多少」，再用最右邊一句話講為什麼。
 */
export function ResultsDemo() {
  return (
    <div className="flex size-full flex-col gap-3 pr-1.5 pb-1.5">
      <div
        className={`grid shrink-0 ${RESULT_COLS} items-end px-8 font-display text-[18px] font-semibold tracking-[0.12em] text-faint`}
      >
        <span>{RESULTS_COLUMNS[0]}</span>
        <span>{RESULTS_COLUMNS[1]}</span>
        <span aria-hidden />
        <span>{RESULTS_COLUMNS[2]}</span>
        <span>{RESULTS_COLUMNS[3]}</span>
      </div>

      <ul className="grid min-h-0 flex-1 auto-rows-fr gap-3">
        {RESULTS.map((row) => (
          <li
            key={row.task}
            className={`elevate-sm grid min-h-0 ${RESULT_COLS} items-center rounded-2xl border-frame border-l-[6px] border-line border-l-teal bg-panel px-8`}
          >
            <span className="text-[28px] leading-snug font-bold text-paper">
              {row.task}
            </span>
            <span className="text-[26px] text-muted line-through decoration-coral decoration-[3px]">
              {row.before}
            </span>
            <span aria-hidden className="grid place-items-start">
              <svg
                viewBox="0 0 48 48"
                width={40}
                height={40}
                fill="none"
                stroke="var(--color-muted)"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M8 24 H38 M28 13 L39 24 L28 35" />
              </svg>
            </span>
            <span className="font-display text-[38px] leading-none font-bold whitespace-nowrap text-teal">
              {row.after}
            </span>
            <span className="text-[22px] leading-snug text-muted">
              <TailText text={row.why} />
            </span>
          </li>
        ))}
      </ul>

      <p className="shrink-0 px-2 pt-1 text-[20px] text-muted">{RESULTS_NOTE}</p>
    </div>
  );
}
