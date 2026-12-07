import { useState } from 'react';
import {
  AppWindow,
  Badge,
  PromptCard,
  ReplayButton,
  SectionLabel,
  SegmentedSwitch,
  StatusMark,
  Tag,
  TailText,
  Verdict,
  fadeStyle,
  pillClass,
  thinFrame,
  tintBg,
  toneEdge,
  useEntered,
  type StatusKind,
  type Tone,
} from '../../../components/demo-kit';
import {
  CHALLENGE,
  COVER,
  PITFALLS,
  PITFALL_TEXT,
  PROMPTS,
  PROMPT_TEXT,
  QUIZ,
  QUIZ_TEXT,
  STREAK,
  STREAK_TEXT,
  THANKS,
  WEEKS,
  WEEK_TEXT,
  quizVerdict,
  type Pitfall,
  type Week,
} from './content';
import { smoothPath } from './curve';

/*
 * 〈30 天 AI 學習心得〉的互動頁。
 * 畫面上的字（包括按鈕、標籤、提示句、aria-label）都在 content.ts，這裡只管版面：
 * 換題材時不用改這個檔案。尺寸都是舞台像素（內容區 1824 寬）。
 */

/* ── 小零件 ───────────────────────────────────────────────── */

/** 淡色底 + 6px 實心左框 + 狀態圓章：「卡在哪」「怎麼過的」「我學到」都長這樣 */
function Callout({
  kind,
  tone,
  title,
  text,
  className = '',
}: {
  kind: StatusKind;
  tone: Tone;
  title: string;
  text: string;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col justify-center gap-2 rounded-2xl ${thinFrame} border-l-[6px] border-line ${toneEdge[tone]} ${tintBg[tone]} px-6 py-5 ${className}`}
    >
      <p className="flex items-center gap-3 text-[24px] font-bold text-paper">
        <StatusMark kind={kind} size={38} />
        {title}
      </p>
      <p className="text-[26px] leading-snug text-paper">
        <TailText text={text} />
      </p>
    </div>
  );
}

/* ── 第 1 頁：封面 ────────────────────────────────────────── */

/** 右邊三張便利貼的位置與角度（右欄 660 × 660 裡的座標）。封面與謝謝頁共用 */
const NOTE_SPOTS = [
  { top: 10, left: 0, rotate: -5 },
  { top: 232, left: 150, rotate: 3 },
  { top: 454, left: 36, rotate: -2 },
];

interface StickyNote {
  /** 膠囊裡的字（DAY 1、共筆…） */
  tag: string;
  text: string;
  sub: string;
  tone: Tone;
  /** 網址、指令這種字用等寬字 */
  mono?: boolean;
}

/**
 * 一疊斜貼、有紙膠帶的便利貼。外層負責角度，內層負責彈進來（兩個都用 transform，不能放同一層）。
 * stamp：最後一張的右下角蓋一個勾勾章。
 */
function StickyStack({ notes, stamp = false }: { notes: StickyNote[]; stamp?: boolean }) {
  const lastNote = notes.length - 1;
  return (
    <div className="relative h-[660px]">
      {notes.map((note, i) => {
        const spot = NOTE_SPOTS[i % NOTE_SPOTS.length];
        return (
          <div
            key={note.tag}
            className="absolute w-[470px]"
            style={{
              top: spot.top,
              left: spot.left,
              transform: `rotate(${spot.rotate}deg)`,
            }}
          >
            <div
              className="animate-bounce-in"
              style={{ animationDelay: `${180 + i * 170}ms` }}
            >
              <div className="elevate relative rounded-2xl border-frame border-line bg-panel px-8 pt-8 pb-7">
                {/* 紙膠帶 */}
                <span
                  aria-hidden
                  className={`absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 -rotate-3 rounded-sm bg-highlight ${thinFrame} border-line`}
                />
                <Tag tone={note.tone}>{note.tag}</Tag>
                <p
                  className={`mt-4 leading-tight font-bold text-paper ${
                    note.mono
                      ? 'font-mono text-[30px]'
                      : 'text-[36px]'
                  }`}
                >
                  {note.text}
                </p>
                <p className="mt-2 text-[22px] text-muted">{note.sub}</p>
                {stamp && i === lastNote && (
                  <StatusMark
                    kind="ok"
                    size={60}
                    pop
                    delay={900}
                    className="absolute -right-5 -bottom-5"
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const COVER_NOTES: StickyNote[] = COVER.notes.map((note) => ({
  tag: note.day,
  text: note.text,
  sub: note.sub,
  tone: note.tone,
}));

export function CoverDemo() {
  return (
    // contain: paint：便利貼彈進來、勾勾蓋章的途中會放大，不讓它撐出捲動範圍
    <div className="grid size-full grid-cols-[1fr_660px] items-center gap-10 pl-2 [contain:paint]">
      <div className="flex min-w-0 flex-col">
        <p className="kicker-prefix font-display text-[24px] font-semibold tracking-[0.16em] text-acid">
          {COVER.kicker}
        </p>
        <h2 className="mt-5 font-display text-[124px] leading-[1.06] font-bold tracking-tight text-paper">
          <span className="marker">{COVER.headingMarked}</span>
          <br />
          {COVER.headingRest}
        </h2>
        <p className="mt-6 text-[32px] leading-[1.6] text-muted">{COVER.lead}</p>

        <ul className="mt-10 flex gap-5">
          {COVER.stats.map((stat) => (
            <li
              key={stat.label}
              className="elevate-sm flex min-w-[220px] flex-col rounded-2xl border-frame border-line bg-panel px-6 py-4"
            >
              <span className="font-display leading-none font-bold text-acid">
                <span className="text-[56px]">{stat.value}</span>
                <span className="ml-1.5 text-[26px]">{stat.unit}</span>
              </span>
              <span className="mt-2 text-[20px] text-muted">{stat.label}</span>
            </li>
          ))}
        </ul>

        <SpeakerLine />
      </div>

      <StickyStack notes={COVER_NOTES} stamp />
    </div>
  );
}

/** 講者列：頭像圓 + 名字 + 身分 + 活動徽章。封面與謝謝頁共用 */
function SpeakerLine() {
  return (
    <div className="mt-10 flex items-center gap-5">
      <Badge size={76} tone="acid" lift fontSize={36}>
        {COVER.speaker.initial}
      </Badge>
      <div>
        <p className="text-[28px] leading-tight font-bold text-paper">
          {COVER.speaker.name}
        </p>
        <p className="mt-1 text-[21px] text-muted">{COVER.speaker.role}</p>
      </div>
      <Tag tone="highlight" className="ml-3">
        {COVER.event}
      </Tag>
    </div>
  );
}

/* ── 第 2 頁：我為什麼開始（右半邊的挑戰書） ─────────────── */

export function ChallengeDemo() {
  return (
    // contain: paint：印章蓋下來前是放大 1.8 倍的（看不見但佔位置），不讓它撐出捲動範圍
    <div className="grid size-full place-items-center [contain:paint]">
      {/* 外層負責角度，內層負責彈進來 */}
      <div style={{ transform: 'rotate(2.5deg)' }}>
        <div className="animate-bounce-in" style={{ animationDelay: '200ms' }}>
          <div className="elevate-lg relative w-[560px] rounded-3xl border-frame border-line bg-panel px-11 pt-12 pb-10">
            <span
              aria-hidden
              className={`absolute -top-4 left-1/2 h-8 w-32 -translate-x-1/2 rotate-2 rounded-sm bg-highlight ${thinFrame} border-line`}
            />
            <p className="font-display text-[22px] font-semibold tracking-[0.14em] text-acid">
              {CHALLENGE.title}
            </p>
            <p className="mt-2 font-display text-[44px] leading-tight font-bold text-paper">
              {CHALLENGE.heading}
            </p>
            <ul className="mt-8 flex flex-col gap-5">
              {CHALLENGE.rules.map((rule) => (
                <li key={rule} className="flex items-center gap-4">
                  <StatusMark kind="ok" size={40} />
                  <span className="text-[27px] leading-snug text-paper">{rule}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex items-end gap-6 border-t-[3px] border-dashed border-line-soft pt-6">
              <div>
                <p className="text-[19px] text-muted">{CHALLENGE.signerLabel}</p>
                <p className="mt-1 font-display text-[34px] leading-none font-bold text-paper">
                  {CHALLENGE.signer}
                </p>
              </div>
              <p className="font-display text-[21px] text-muted">{CHALLENGE.date}</p>
            </div>
            {/* 印章：白底圓 + 粗框，字壓在白底上 */}
            <span
              className="animate-stamp-pop absolute right-8 -bottom-10 grid size-[132px] -rotate-12 place-items-center rounded-full border-[5px] border-coral bg-panel font-display text-[30px] font-bold text-coral"
              style={{ animationDelay: '700ms' }}
            >
              {CHALLENGE.stamp}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 第 3 頁：30 天時間軸 ─────────────────────────────────── */

/**
 * 信心曲線的座標：寬度跟內容區一樣是 1824，四個點落在下面四欄卡片的正中間。
 * 四欄 gap-6（24px）→ 每欄 (1824 − 72) / 4 = 438，中心 219、681、1143、1605。
 * 高 220：信心 1 到 5 佔滿 high 到 low 這 140px，「第 2 週撞牆」的低谷後排也看得出來。
 */
const CURVE = { width: 1824, height: 220, high: 56, low: 196, col: 438, gap: 24 };

const moodY = (mood: number) =>
  CURVE.low - ((Math.min(Math.max(mood, 1), 5) - 1) / 4) * (CURVE.low - CURVE.high);

const colX = (i: number) => CURVE.col / 2 + i * (CURVE.col + CURVE.gap);

function MoodCurve({ current }: { current: number }) {
  const dots = WEEKS.map((week, i) => [colX(i), moodY(week.mood)] as const);
  const line = smoothPath([
    [0, dots[0][1]],
    ...dots,
    [CURVE.width, dots[dots.length - 1][1]],
  ]);
  const label = WEEKS.map((week) => WEEK_TEXT.curveItem(week.label, week.mood)).join('、');

  return (
    <svg
      viewBox={`0 0 ${CURVE.width} ${CURVE.height}`}
      className="block w-full shrink-0"
      role="img"
      aria-label={WEEK_TEXT.curveName(label)}
    >
      <path
        d={`${line} L${CURVE.width},${CURVE.height} L0,${CURVE.height} Z`}
        fill="var(--color-acid)"
        fillOpacity={0.08}
      />
      <path
        d={line}
        fill="none"
        stroke="var(--color-acid)"
        strokeWidth={6}
        strokeLinecap="round"
      />
      {dots.map(([x, y], i) => {
        const active = i === current;
        const week = WEEKS[i];
        return (
          <g key={week.label}>
            <line
              x1={x}
              x2={x}
              y1={y + (active ? 18 : 13)}
              y2={CURVE.height}
              stroke={active ? 'var(--color-acid)' : 'var(--color-faint)'}
              strokeWidth={active ? 4 : 2}
              strokeDasharray="4 8"
              strokeLinecap="round"
            />
            <circle
              cx={x}
              cy={y}
              r={active ? 16 : 11}
              fill={active ? 'var(--color-acid)' : 'var(--color-panel)'}
              stroke={active ? 'var(--color-line)' : 'var(--color-acid)'}
              strokeWidth={active ? 3 : 5}
            />
            <text
              x={x}
              y={y - (active ? 30 : 24)}
              textAnchor="middle"
              fill={active ? 'var(--color-acid)' : 'var(--color-paper)'}
              fontSize={active ? 26 : 22}
              fontWeight={700}
            >
              {active ? WEEK_TEXT.moodActive(week.mood) : WEEK_TEXT.mood(week.mood)}
            </text>
            {week.moodNote && (
              // 放在上方標籤的右邊：點的右側緊貼著曲線，字放那裡會壓到線
              <text
                x={x + 84}
                y={y - (active ? 30 : 24)}
                fill="var(--color-paper)"
                fontSize={22}
                fontWeight={700}
              >
                {week.moodNote}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** 選中那一週的內容。換週時整塊重新掛載，淡入一次 */
function WeekDetail({ week }: { week: Week }) {
  const entered = useEntered();

  return (
    <div
      className="elevate grid min-h-0 flex-1 grid-cols-[1.1fr_1fr] gap-10 rounded-3xl border-frame border-line bg-panel px-10 py-8"
      style={fadeStyle(entered, 0, 260)}
    >
      <div className="flex min-w-0 flex-col justify-center gap-7">
        <p className="font-display text-[26px] font-bold text-paper">
          {WEEK_TEXT.didTitle(week.label)}
        </p>
        <ol className="flex flex-col gap-6">
          {week.did.map((item, n) => (
            <li key={item} className="flex items-center gap-5">
              <Badge size={48} tone="acid" fontSize={24}>
                {n + 1}
              </Badge>
              <span className="text-[30px] leading-snug text-paper">
                <TailText text={item} />
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <Callout kind="no" tone="coral" title={WEEK_TEXT.stuck} text={week.stuck} className="flex-1" />
        <Callout kind="ok" tone="teal" title={WEEK_TEXT.fix} text={week.fix} className="flex-1" />
      </div>
    </div>
  );
}

export function TimelineDemo() {
  const [current, setCurrent] = useState(1);
  const week = WEEKS[current];

  return (
    <div className="flex size-full min-h-0 flex-col gap-4">
      <MoodCurve current={current} />

      <div role="group" aria-label={WEEK_TEXT.pickName} className="grid shrink-0 grid-cols-4 gap-6">
        {WEEKS.map((item, i) => {
          const active = i === current;
          return (
            <button
              key={item.label}
              type="button"
              aria-pressed={active}
              onClick={() => setCurrent(i)}
              className={`pressable flex h-[100px] flex-col justify-center gap-2 rounded-2xl border-frame border-line px-6 text-left ${
                active ? 'bg-acid' : 'bg-panel hover:bg-panel-lift'
              }`}
            >
              <span className="flex items-center gap-3">
                <Tag tone={active ? 'highlight' : 'ink'}>{item.label}</Tag>
                <span
                  className={`font-display text-[19px] ${
                    active ? 'text-on-accent' : 'text-muted'
                  }`}
                >
                  {item.days}
                </span>
              </span>
              <span
                className={`text-[28px] leading-tight font-bold ${
                  active ? 'text-on-accent' : 'text-paper'
                }`}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      <WeekDetail key={current} week={week} />
    </div>
  );
}

/* ── 第 4 頁：踩過的坑（翻牌卡） ──────────────────────────── */

function FlipCard({
  index,
  item,
  flipped,
  onToggle,
}: {
  index: number;
  item: Pitfall;
  flipped: boolean;
  onToggle: () => void;
}) {
  const face =
    'elevate col-start-1 row-start-1 flex flex-col rounded-3xl border-frame border-line bg-panel px-9 py-8 [backface-visibility:hidden]';

  return (
    <button
      type="button"
      aria-pressed={flipped}
      onClick={onToggle}
      aria-label={
        flipped
          ? PITFALL_TEXT.backName(index + 1, item.result, item.lesson)
          : PITFALL_TEXT.frontName(index + 1, item.question)
      }
      className="h-full min-h-0 rounded-3xl text-left transition-transform duration-150 [perspective:4000px] hover:-translate-y-1 motion-reduce:transition-none"
    >
      {/* 只轉這一層；perspective 拉得很遠，翻到一半時卡片不會變大太多（不會擠出捲動範圍） */}
      <span
        className="grid h-full transition-transform duration-[420ms] ease-[cubic-bezier(0.65,0,0.35,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}
      >
        {/* 正面：先猜 */}
        <span aria-hidden={flipped} className={face}>
          <span className="flex items-center gap-3">
            <Tag tone="coral">{PITFALL_TEXT.tag(index + 1)}</Tag>
            <span className="text-[20px] text-muted">{PITFALL_TEXT.guess}</span>
          </span>
          <span className="mt-6 block font-display text-[33px] leading-snug font-bold text-paper">
            <TailText text={item.question} />
          </span>
          <span className="grid flex-1 place-items-center py-4" aria-hidden>
            <span className="animate-float-slow" style={{ ['--float-rotate' as string]: '-6deg' }}>
              <Badge size={96} tone="highlight" fontSize={58}>
                ?
              </Badge>
            </span>
          </span>
          <span className="flex justify-center">
            <span className="animate-reveal-hint inline-flex h-12 items-center rounded-full bg-acid px-6 text-[22px] font-bold text-on-accent">
              {PITFALL_TEXT.flipHint}
            </span>
          </span>
        </span>

        {/* 背面：結果與教訓。✕ 縮成小章放在標籤旁，卡片下半整塊留給「我學到」 */}
        <span
          aria-hidden={!flipped}
          className={`${face} [transform:rotateY(180deg)]`}
        >
          <span className="flex items-center gap-3">
            <Tag tone="coral">{PITFALL_TEXT.tag(index + 1)}</Tag>
            <span className="text-[20px] text-muted">{PITFALL_TEXT.after}</span>
            {/* 換 key 才會重播蓋章 */}
            <StatusMark
              key={flipped ? 'on' : 'off'}
              kind="no"
              size={48}
              pop={flipped}
              delay={260}
              className="ml-auto"
            />
          </span>
          {/* 固定兩行高：三張卡的「我學到」框才會從同一個高度開始 */}
          <span className="mt-5 block min-h-[2lh] text-[30px] leading-snug font-bold text-paper">
            <TailText text={item.result} />
          </span>
          <span
            className={`mt-6 flex flex-1 flex-col justify-center rounded-2xl ${thinFrame} border-l-[6px] border-line border-l-teal tint-teal px-8 py-6`}
          >
            <span className="flex items-center gap-3 text-[26px] font-bold text-paper">
              <StatusMark kind="ok" size={40} />
              {PITFALL_TEXT.lesson}
            </span>
            <span className="mt-4 block text-[34px] leading-snug font-bold text-paper">
              <TailText text={item.lesson} />
            </span>
          </span>
          <span className="mt-4 block text-center text-[18px] text-muted">
            {PITFALL_TEXT.flipBack}
          </span>
        </span>
      </span>
    </button>
  );
}

export function PitfallsDemo() {
  const [open, setOpen] = useState<boolean[]>(() => PITFALLS.map(() => false));
  const count = open.filter(Boolean).length;
  const allOpen = count === PITFALLS.length;

  const toggle = (index: number) =>
    setOpen((prev) => prev.map((value, i) => (i === index ? !value : value)));

  return (
    <div className="flex size-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 items-center gap-4">
        <span className="flex gap-2" aria-hidden>
          {open.map((value, i) => (
            <Badge key={PITFALLS[i].question} size={34} tone={value ? 'acid' : 'panel'} fontSize={17}>
              {i + 1}
            </Badge>
          ))}
        </span>
        <p className="text-[24px] text-muted" role="status">
          {PITFALL_TEXT.countLead}{' '}
          <span className="font-display text-[30px] font-bold text-paper">{count}</span> /{' '}
          {PITFALLS.length} {PITFALL_TEXT.countUnit}
        </p>
        <button
          type="button"
          className={`${pillClass(false)} ml-auto`}
          onClick={() => setOpen(PITFALLS.map(() => !allOpen))}
        >
          {allOpen ? PITFALL_TEXT.closeAll : PITFALL_TEXT.openAll}
        </button>
      </div>

      {/* py-5：翻到一半時卡片會因為透視稍微變高，留一點空間 */}
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-8 py-5">
        {PITFALLS.map((item, i) => (
          <FlipCard
            key={item.question}
            index={i}
            item={item}
            flipped={open[i]}
            onToggle={() => toggle(i)}
          />
        ))}
      </div>
    </div>
  );
}

/* ── 第 5 頁：最常用的三個提示詞 ─────────────────────────── */

export function PromptsDemo() {
  return (
    // 三欄共用同一組列（subgrid）：標題、卡片、說明各自對齊，卡片一樣高
    <div className="grid size-full grid-cols-3 grid-rows-[auto_auto_auto] content-center gap-x-8 gap-y-7 pr-2 pb-2">
      {PROMPTS.map((prompt, i) => (
        <section key={prompt.title} className="row-span-3 grid min-w-0 grid-rows-subgrid">
          <header className="flex items-center gap-4">
            <Badge size={72} tone="acid" lift fontSize={36}>
              {i + 1}
            </Badge>
            <div className="min-w-0">
              <h3 className="font-display text-[40px] leading-tight font-bold text-paper">
                {prompt.title}
              </h3>
              <p className="mt-1 text-[23px] text-muted">{prompt.when}</p>
            </div>
          </header>
          <PromptCard
            text={prompt.text}
            marks={prompt.marks}
            label={PROMPT_TEXT.cardLabel}
            where={PROMPT_TEXT.cardWhere}
            textClass="text-[27px] leading-[1.85]"
          />
          <div
            className={`flex flex-col justify-center rounded-2xl ${thinFrame} border-l-[6px] border-line border-l-acid tint-acid px-6 py-5`}
          >
            <p className="text-[21px] font-bold text-paper">{PROMPT_TEXT.why}</p>
            <p className="mt-1.5 text-[24px] leading-snug text-paper">
              <TailText text={prompt.why} />
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}

/* ── 第 6 頁：我的第一個小工具（右半邊，跟左邊的程式碼對照） ── */

type Version = 'ai' | 'mine';

/*
 * 切換的字直接講差別在哪：差的就是左邊亮起來的那三行（字在 content.ts 的 STREAK_TEXT.versions）。
 * 左邊的程式碼永遠是補好的版本，所以不要寫「AI 初版」，台下會以為左邊的程式碼本身有 bug。
 */
const VERSIONS = [
  { id: 'ai', label: STREAK_TEXT.versions.ai },
  { id: 'mine', label: STREAK_TEXT.versions.mine },
] as const;

export function StreakDemo() {
  const [version, setVersion] = useState<Version>('ai');
  const [days, setDays] = useState(STREAK.start);
  const limited = version === 'mine';
  const done = limited && days >= STREAK.goal;
  const over = days > STREAK.goal;
  const percent = Math.min(days / STREAK.goal, 1) * 100;

  const switchTo = (next: Version) => {
    setVersion(next);
    setDays(STREAK.start);
  };

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex items-center gap-4">
        <SectionLabel>{STREAK_TEXT.title}</SectionLabel>
        <SegmentedSwitch
          label={STREAK_TEXT.versionsName}
          options={VERSIONS}
          value={version}
          onChange={switchTo}
          size="sm"
          className="ml-auto"
        />
      </div>

      {/* 那三行：還沒補是 ✕、補上了是 ✓（圓章 + 一句話，不只靠左框的顏色） */}
      <div
        className={`rounded-xl ${thinFrame} border-l-[6px] border-line ${
          limited ? 'border-l-teal' : 'border-l-coral'
        } bg-panel-lift px-5 py-3`}
      >
        <p className="flex items-center gap-2.5 text-[19px] font-bold text-paper">
          <StatusMark kind={limited ? 'ok' : 'no'} size={28} />
          {limited ? STREAK_TEXT.fixed : STREAK_TEXT.missing}
        </p>
        <ul className="mt-2 flex flex-col gap-1 font-mono text-[18px] leading-snug">
          {STREAK.added.map((line) => (
            <li key={line} className="flex items-baseline gap-3">
              <span
                aria-hidden
                className={`font-bold ${limited ? 'text-teal' : 'text-faint'}`}
              >
                +
              </span>
              <span className={limited ? 'text-paper' : 'text-muted'}>
                {line}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <AppWindow
        variant="browser"
        url={STREAK.url}
        label={STREAK_TEXT.appName}
        right={
          <ReplayButton
            size="sm"
            label={STREAK_TEXT.restart}
            onClick={() => setDays(STREAK.start)}
          />
        }
        bodyClassName="flex flex-col items-center gap-6 px-10 pt-8 pb-8"
      >
        <p className="font-display text-[46px] leading-none font-bold text-paper">
          {STREAK_TEXT.counterLead}{' '}
          <span className={over ? 'text-coral' : 'text-acid'}>{days}</span>{' '}
          {STREAK_TEXT.counterUnit}
        </p>
        <div className="w-full">
          <div className={`h-9 w-full rounded-full bg-ink-soft p-1 ${thinFrame} border-line`}>
            <div
              className="h-full rounded-full bg-acid transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-3 flex justify-between font-display text-[22px] text-muted">
            <span>{STREAK_TEXT.start}</span>
            <span className={over ? 'font-bold text-coral' : ''}>
              {days} / {STREAK.goal}
            </span>
          </p>
        </div>
        <button
          type="button"
          className={pillClass(true)}
          disabled={done}
          onClick={() => setDays((n) => n + 1)}
        >
          {done ? STREAK_TEXT.buttonDone : STREAK_TEXT.button}
        </button>
      </AppWindow>

      {/* 結論列固定高度，換內容時下面的東西不會跳 */}
      <div className="flex h-[60px] items-center">
        {done ? (
          <Verdict kind="ok">{STREAK_TEXT.done}</Verdict>
        ) : over ? (
          <Verdict kind="no">{STREAK_TEXT.over(days)}</Verdict>
        ) : (
          <p className="text-[21px] leading-snug text-muted">
            <TailText text={STREAK_TEXT.hint(STREAK.goal)} />
          </p>
        )}
      </div>
    </div>
  );
}

/* ── 第 8 頁：小測驗 ─────────────────────────────────────── */

const LETTERS = ['A', 'B', 'C', 'D'];

type OptionState = 'idle' | 'right' | 'wrong' | 'rest';

const optionLook: Record<OptionState, string> = {
  // idle 的左框只有 thinFrame 寬，多給一點左內距，答題後換成 6px 左框時字不會跳
  idle: `pressable bg-panel hover:bg-panel-lift border-line pl-[28px] text-paper`,
  right: 'tint-teal border-line border-l-[6px] border-l-teal pl-6 text-paper',
  wrong: 'tint-coral border-line border-l-[6px] border-l-coral pl-6 text-paper',
  rest: 'bg-panel border-line-soft pl-[28px] text-muted',
};

export function QuizDemo() {
  const [current, setCurrent] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() => QUIZ.map(() => null));

  const item = QUIZ[current];
  const picked = picks[current];
  const answered = picked !== null;
  const correct = answered && picked === item.answer;
  const score = picks.filter((pick, i) => pick === QUIZ[i].answer).length;
  const finished = picks.every((pick) => pick !== null);
  const nextOpen = picks.findIndex((pick, i) => pick === null && i !== current);

  const choose = (option: number) => {
    if (answered) return;
    setPicks((prev) => prev.map((pick, i) => (i === current ? option : pick)));
  };

  const restart = () => {
    setPicks(QUIZ.map(() => null));
    setCurrent(0);
  };

  const stateOf = (option: number): OptionState => {
    if (!answered) return 'idle';
    if (option === item.answer) return 'right';
    if (option === picked) return 'wrong';
    return 'rest';
  };

  return (
    <div className="grid size-full min-h-0 grid-cols-[1fr_440px] gap-8 pr-2 pb-2">
      {/* 左：題目 */}
      <section className="elevate flex min-h-0 flex-col rounded-3xl border-frame border-line bg-panel px-10 py-8">
        <div className="flex items-center gap-3">
          <Tag tone="acid">{QUIZ_TEXT.number(current + 1)}</Tag>
          <span className="text-[20px] text-muted">{QUIZ_TEXT.meta(QUIZ.length)}</span>
        </div>
        <h3 className="mt-6 font-display text-[40px] leading-snug font-bold text-paper">
          <TailText text={item.question} />
        </h3>

        <div role="group" aria-label={QUIZ_TEXT.optionsName} className="mt-8 flex flex-col gap-5">
          {item.options.map((option, n) => {
            const state = stateOf(n);
            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                onClick={() => choose(n)}
                className={`flex min-h-[96px] items-center gap-5 rounded-2xl pr-6 text-left text-[27px] leading-snug ${thinFrame} ${optionLook[state]}`}
              >
                <Badge
                  size={48}
                  tone={state === 'right' ? 'teal' : state === 'wrong' ? 'coral' : 'panel'}
                  fontSize={24}
                >
                  {LETTERS[n]}
                </Badge>
                <span className="min-w-0 flex-1">
                  <TailText text={option} />
                </span>
                {state === 'right' && (
                  <StatusMark kind="ok" size={38} word={QUIZ_TEXT.right} pop />
                )}
                {state === 'wrong' && (
                  <StatusMark kind="no" size={38} word={QUIZ_TEXT.picked} pop />
                )}
              </button>
            );
          })}
        </div>

        {/* 回饋列：固定高度，答題前是虛線框 */}
        <div className="mt-auto pt-6">
          {answered ? (
            <div
              role="status"
              className={`flex h-[128px] items-center gap-5 rounded-2xl ${thinFrame} border-l-[6px] border-line px-6 ${
                correct ? 'tint-teal border-l-teal' : 'tint-coral border-l-coral'
              }`}
            >
              <StatusMark kind={correct ? 'ok' : 'no'} size={52} pop />
              <div className="min-w-0 flex-1">
                <p className="text-[25px] font-bold text-paper">
                  {correct ? QUIZ_TEXT.correct : QUIZ_TEXT.wrong}
                </p>
                <p className="mt-1 text-[22px] leading-snug text-paper">
                  <TailText text={item.why} />
                </p>
              </div>
              {nextOpen >= 0 && (
                <button
                  type="button"
                  className={pillClass(true)}
                  onClick={() => setCurrent(nextOpen)}
                >
                  {QUIZ_TEXT.next}
                  <span aria-hidden>→</span>
                </button>
              )}
            </div>
          ) : (
            <p className="flex h-[128px] items-center justify-center rounded-2xl border-[3px] border-dashed border-line-soft text-[22px] text-faint">
              {QUIZ_TEXT.waiting}
            </p>
          )}
        </div>
      </section>

      {/* 右：得分 */}
      <aside className="elevate flex min-h-0 flex-col rounded-3xl border-frame border-line bg-panel px-8 py-8">
        <SectionLabel>{QUIZ_TEXT.scoreTitle}</SectionLabel>
        <p className="mt-2 font-display leading-none font-bold">
          <span key={score} className="animate-value-drop inline-block text-[120px] text-acid">
            {score}
          </span>
          <span className="ml-2 text-[48px] text-muted">/ {QUIZ.length}</span>
        </p>

        <ol className="mt-8 flex flex-col gap-4">
          {QUIZ.map((question, i) => {
            const pick = picks[i];
            const active = i === current;
            return (
              <li key={question.question}>
                <button
                  type="button"
                  aria-current={active ? 'step' : undefined}
                  onClick={() => setCurrent(i)}
                  className={`flex h-[80px] w-full items-center gap-4 rounded-2xl pr-5 text-left ${thinFrame} border-line ${
                    active
                      ? 'tint-acid border-l-[6px] border-l-acid pl-5'
                      : 'bg-panel pl-[24px] hover:bg-panel-lift'
                  }`}
                >
                  <span className="text-[24px] font-bold text-paper">
                    {QUIZ_TEXT.number(i + 1)}
                  </span>
                  <span className="ml-auto">
                    {pick === null ? (
                      <span className="text-[20px] text-muted">{QUIZ_TEXT.unanswered}</span>
                    ) : (
                      <StatusMark
                        kind={pick === question.answer ? 'ok' : 'no'}
                        size={34}
                        word={pick === question.answer ? QUIZ_TEXT.gotRight : QUIZ_TEXT.gotWrong}
                      />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-auto flex min-h-[124px] flex-col justify-end gap-4">
          {finished ? (
            <>
              <Verdict kind={score === QUIZ.length ? 'ok' : 'partly'} key={score}>
                {quizVerdict(score, QUIZ.length)}
              </Verdict>
              <button type="button" className={`${pillClass(false)} self-start`} onClick={restart}>
                <span aria-hidden>↻</span>
                {QUIZ_TEXT.again}
              </button>
            </>
          ) : (
            <p className="flex min-h-[124px] items-center justify-center rounded-2xl border-[3px] border-dashed border-line-soft px-6 text-center text-[21px] leading-snug text-faint">
              <TailText text={QUIZ_TEXT.pending(QUIZ.length)} />
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

/* ── 第 10 頁：謝謝（跟封面呼應：大標加螢光筆、右邊一疊便利貼） ── */

const THANKS_NOTES: StickyNote[] = THANKS.notes.map((note) => ({
  tag: note.label,
  text: note.text,
  sub: note.sub,
  tone: note.tone,
  mono: note.mono,
}));

export function ThanksDemo() {
  return (
    <div className="grid size-full grid-cols-[1fr_660px] items-center gap-10 pl-2 [contain:paint]">
      <div className="flex min-w-0 flex-col">
        <p className="kicker-prefix font-display text-[24px] font-semibold tracking-[0.16em] text-acid">
          {THANKS.kicker}
        </p>
        <h2 className="mt-5 font-display text-[124px] leading-[1.06] font-bold tracking-tight text-paper">
          {THANKS.headingBefore}
          <br />
          <span className="marker">{THANKS.headingMarked}</span>
          {THANKS.headingAfter}
        </h2>
        <p className="mt-6 text-[32px] leading-[1.6] text-muted">
          <TailText text={THANKS.lead} />
        </p>
        <SpeakerLine />
      </div>

      <StickyStack notes={THANKS_NOTES} />
    </div>
  );
}

