import { useState, type ReactNode } from 'react';
import {
  AiAvatar,
  ArrowLayer,
  Badge,
  Mover,
  Place,
  SceneFrame,
  SectionLabel,
  SegmentedSwitch,
  StatusMark,
  Tag,
  TailText,
  Verdict,
  pillClass,
  solidBg,
  straight,
  tintBg,
  toneEdge,
  toneText,
  useEntered,
  useJumpToStep,
  usePageOf,
  useStepper,
  type ArrowSpec,
  type Tone,
} from '../../../components/demo-kit';
import { Glyph } from './glyphs';
import { toneTop, weekSpan } from './look';
import {
  ASK,
  BUDGET,
  BUDGET_NOTE,
  BUDGET_TEXT,
  BUDGET_TOTAL,
  CASE_OPTIONS,
  COVER,
  DECISION,
  FLOW_CASES,
  FLOW_HOLD,
  FLOW_NODES,
  FLOW_TEXT,
  HOLIDAY_LABEL,
  HOLIDAY_WEEK,
  MILESTONES,
  MONTHS,
  PAINS,
  PAINS_TITLE,
  REPEAT_CATEGORIES,
  REPEAT_SHARE,
  RISKS,
  RISK_LEVELS,
  RISK_TEXT,
  RISK_VIEWS,
  SIDE_STATS,
  STATS_TEXT,
  SUMMARY,
  SUMMARY_TEXT,
  THRESHOLD,
  TIMELINE_TEXT,
  WEEKS,
  formatAmount,
  riskLook,
  type CaseId,
  type FlowCase,
  type FlowNode,
  type RiskLevel,
  type RiskView,
} from './proposal-data';

/*
 * 這份提案的互動頁。畫面上的字（包括按鈕、欄名、單位、aria-label）都在 proposal-data.ts，
 * 這裡只負責「怎麼畫」：換題材時不用改這個檔案。
 * 尺寸是舞台像素：有一行導言時，一頁 demo 可用約 1824 × 785。
 */

/** 掛上去時從下方 8px 淡入；換 key 就重播一次。減少動態效果時直接顯示 */
function FadeIn({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const entered = useEntered();
  return (
    <div
      className={`transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
        entered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/** 比 Tag 大一號的實心標籤，跟 26px 內文並排用 */
function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex h-12 shrink-0 items-center rounded-full px-5 text-[24px] font-bold whitespace-nowrap text-on-accent ${solidBg[tone]}`}
    >
      {children}
    </span>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 1 頁：封面
 * 左邊題目，右邊一欄正式的提案資訊（提案人、對象、日期、請求）。
 * 不放插圖：專業主題靠字與細線撐場面，跟後面的報告頁同一個調性。
 * ════════════════════════════════════════════════════════════ */

export function ProCoverDemo() {
  return (
    <div className="grid size-full grid-cols-[1fr_620px] items-center gap-20 pl-2">
      <div className="flex min-w-0 flex-col">
        <p className="kicker-prefix font-display text-[24px] font-semibold tracking-[0.16em] text-acid">
          {COVER.kicker}
        </p>
        <h2 className="mt-6 font-display text-[112px] leading-[1.05] font-bold tracking-tight text-paper">
          {COVER.heading}
        </h2>
        <p className="mt-8 max-w-[900px] text-[32px] leading-[1.6] text-muted">
          <TailText text={COVER.lead} />
        </p>
      </div>

      <div className="flex flex-col gap-8 border-l-[3px] border-acid py-2 pl-12">
        <dl className="flex flex-col gap-7">
          {COVER.meta.map((row) => (
            <div key={row.label}>
              <dt className="font-display text-[19px] font-semibold tracking-[0.12em] text-faint">
                {row.label}
              </dt>
              <dd className="mt-1.5 text-[28px] leading-snug font-bold text-paper">
                <TailText text={row.value} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-line pt-5 text-[19px] text-muted">{COVER.note}</p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 2 頁：結論先講
 * 三張結論卡 + 一條請求列。每張卡都能跳到佐證的那一頁。
 * 頁碼不寫死：proposal-data.ts 寫的是目標頁的 id，demo-kit 的 usePageOf 照目前的頁序換算，
 * useJumpToStep 照 id 跳頁。刪頁、調頁序之後按鈕還是對的；目標頁被刪掉，按鈕就不顯示。
 * ════════════════════════════════════════════════════════════ */

export function SummaryDemo() {
  const pageOf = usePageOf();
  const jumpTo = useJumpToStep();
  const askPage = pageOf(ASK.target);

  return (
    <div className="flex size-full flex-col gap-6 pr-1.5 pb-1.5">
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-8">
        {SUMMARY.map((card, index) => {
          const page = pageOf(card.target);
          return (
            <article
              key={card.tag}
              className={`elevate flex min-h-0 flex-col rounded-2xl border-frame border-t-[6px] border-line bg-panel px-10 pt-8 pb-9 ${toneTop[card.tone]}`}
            >
              <div className="flex items-center justify-between">
                <Tag tone={card.tone}>{card.tag}</Tag>
                <span className="font-display text-[22px] font-bold text-faint tabular-nums">
                  0{index + 1}
                </span>
              </div>
              <p
                className={`mt-7 font-display text-[108px] leading-none font-bold tracking-tight whitespace-nowrap ${toneText[card.tone]}`}
              >
                {card.figure}
              </p>
              {/* 結論固定佔兩行高，三張卡的下半部才會對齊 */}
              <p className="mt-7 min-h-[2lh] text-[30px] leading-snug font-bold text-paper">
                <TailText text={card.claim} />
              </p>
              <p className="mt-2 text-[21px] leading-relaxed text-muted">
                <TailText text={card.note} />
              </p>
              <dl className="mt-6 border-t-2 border-line">
                {card.facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-baseline justify-between gap-4 border-b border-line-soft py-2.5"
                  >
                    <dt className="text-[21px] text-muted">{fact.label}</dt>
                    <dd className="text-[23px] font-bold whitespace-nowrap text-paper tabular-nums">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
              {page > 0 && (
                <button
                  type="button"
                  className={`${pillClass(false, 'sm')} mt-auto self-start`}
                  onClick={() => jumpTo(card.target)}
                >
                  {SUMMARY_TEXT.evidence(page)}
                  <span aria-hidden>→</span>
                </button>
              )}
            </article>
          );
        })}
      </div>

      <div className="flex shrink-0 items-center gap-6 rounded-2xl border-frame border-l-[6px] border-line border-l-acid bg-highlight py-5 pr-6 pl-8">
        <Tag tone="acid">{SUMMARY_TEXT.askTag}</Tag>
        <p className="min-w-0 flex-1 text-[28px] leading-snug font-bold text-paper">
          {ASK.text}
        </p>
        {askPage > 0 && (
          <button
            type="button"
            className={pillClass(true, 'sm')}
            onClick={() => jumpTo(ASK.target)}
          >
            {SUMMARY_TEXT.askButton}
            <span aria-hidden>→</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 3 頁（左欄）：四個痛點
 * 跟右欄一樣高，四張卡平均撐滿，兩欄的底部對齊。
 * 正式報告不用彩虹色：四張統一珊瑚色左粗條（「問題」的顏色），只用編號區分。
 * ════════════════════════════════════════════════════════════ */

export function PainPointsDemo() {
  return (
    <div className="flex size-full flex-col gap-8 pr-1.5 pb-1.5">
      <h3 className="shrink-0 font-display text-[40px] font-bold tracking-tight text-paper">
        {PAINS_TITLE}
      </h3>
      <ol className="grid min-h-0 flex-1 auto-rows-fr gap-5">
        {PAINS.map((pain, index) => (
          <li
            key={pain.text}
            className="elevate-sm flex min-h-0 items-center gap-6 rounded-2xl border-frame border-l-[6px] border-line border-l-coral bg-panel px-8"
          >
            <span className="w-[52px] shrink-0 font-display text-[36px] leading-none font-bold text-coral tabular-nums">
              0{index + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-[28px] leading-snug font-bold text-paper">
                <TailText text={pain.text} />
              </span>
              <span className="mt-1.5 block text-[21px] leading-snug text-muted">
                <TailText text={pain.note} />
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 3 頁（右欄）：問題背景的數字
 * 大數字 + 可以點的堆疊長條：點一類，看那一類最常被問的兩題。
 * ════════════════════════════════════════════════════════════ */

export function ProblemStatsDemo() {
  const [catId, setCatId] = useState(REPEAT_CATEGORIES[0].id);
  const cat =
    REPEAT_CATEGORIES.find((item) => item.id === catId) ?? REPEAT_CATEGORIES[0];

  return (
    <div className="flex size-full flex-col gap-8 pr-1.5 pb-1.5">
      <h3 className="shrink-0 font-display text-[40px] font-bold tracking-tight text-paper">
        {STATS_TEXT.title}
      </h3>

      <section className="elevate flex min-h-0 flex-1 flex-col gap-5 rounded-2xl border-frame border-line bg-panel px-8 pt-6 pb-7">
        <div className="flex items-center justify-between">
          <SectionLabel>{STATS_TEXT.total}</SectionLabel>
          <Tag tone="panel" size="sm">
            {STATS_TEXT.sample}
          </Tag>
        </div>

        <div className="flex items-end gap-6">
          <p className="font-display text-[104px] leading-[0.9] font-bold tracking-tight text-acid">
            {REPEAT_SHARE}%
          </p>
          <div className="pb-1">
            <p className="text-[30px] leading-snug font-bold text-paper">
              {STATS_TEXT.shareLabel}
            </p>
            <p className="text-[21px] text-muted">{STATS_TEXT.shareNote}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div role="group" aria-label={STATS_TEXT.barsName} className="flex h-16 gap-1.5">
            {REPEAT_CATEGORIES.map((item) => {
              const on = item.id === cat.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCatId(item.id)}
                  style={{ flexGrow: item.share }}
                  className={`pressable basis-0 rounded-lg px-3 text-[19px] font-bold whitespace-nowrap text-on-accent ${solidBg[item.tone]} ${
                    on ? 'outline-3 outline-offset-3 outline-paper' : ''
                  }`}
                >
                  {item.name} {item.share}%
                </button>
              );
            })}
            <div
              style={{ flexGrow: 100 - REPEAT_SHARE }}
              className="grid basis-0 place-items-center rounded-lg bg-ink-soft text-[19px] text-muted"
            >
              {STATS_TEXT.other} {100 - REPEAT_SHARE}%
            </div>
          </div>
          <p className="text-[18px] text-muted">{STATS_TEXT.hint}</p>
        </div>

        <div
          className={`flex min-h-0 flex-1 flex-col justify-center gap-2 rounded-xl border-l-[6px] px-6 py-3 ${toneEdge[cat.tone]} ${tintBg[cat.tone]}`}
        >
          <FadeIn key={cat.id} className="flex flex-col gap-1.5">
            <p className="pb-1 text-[19px] text-muted">{STATS_TEXT.topTitle(cat.name)}</p>
            {cat.top.map((item) => (
              <p
                key={item.q}
                className="flex items-baseline justify-between gap-4 text-[23px] text-paper"
              >
                <span>「{item.q}」</span>
                <span className="shrink-0 text-[20px] text-muted tabular-nums">
                  {STATS_TEXT.topCount(item.count)}
                </span>
              </p>
            ))}
          </FadeIn>
        </div>
      </section>

      <div className="grid shrink-0 grid-cols-2 gap-6">
        {SIDE_STATS.map((stat) => (
          <div
            key={stat.label}
            className="elevate flex items-center gap-5 rounded-2xl border-frame border-line bg-panel px-7 py-5"
          >
            <p
              className={`font-display text-[48px] leading-none font-bold whitespace-nowrap ${toneText[stat.tone]}`}
            >
              {stat.figure}
            </p>
            <p className="text-[21px] leading-snug text-muted">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 6 頁：系統怎麼回答一個問題
 * 六個節點一步一步亮起；下方卡片顯示這一步手上的資料。
 * 換範例問題會從頭播一次：一題 AI 有把握，一題要轉真人。
 * ════════════════════════════════════════════════════════════ */

/*
 * 畫布座標（SceneFrame 的固定座標框）。
 * 高度預算：可用 785 − 階段列 48 − 字幕 64 − 間距 24 ≈ 649，座標框取 600。
 */
const CANVAS_W = 1720;
const CANVAS_H = 600;
const NODE_W = 230;
const NODE_H = 148;
const NODE_Y = 12;
/** 相鄰節點左緣的距離：6 × 230 + 5 × 68 = 1720 */
const NODE_STEP = 298;
const DETAIL_Y = 200;
const CARET_W = 36;
const CARET_H = 20;

type NodeState = 'done' | 'now' | 'todo';

function FlowNodeCard({
  node,
  index,
  state,
}: {
  node: FlowNode;
  index: number;
  state: NodeState;
}) {
  const look =
    state === 'now'
      ? 'elevate-lg border-acid tint-acid outline-3 outline-acid'
      : state === 'done'
        ? 'border-line bg-panel'
        : 'border-line bg-panel-lift';

  return (
    <div
      className={`relative flex size-full flex-col items-center justify-center gap-1.5 rounded-2xl border-frame transition-colors duration-300 ${look}`}
    >
      <span className="absolute top-3 left-3">
        {state === 'done' ? (
          <StatusMark kind="ok" size={30} />
        ) : (
          <Badge tone={state === 'now' ? 'acid' : 'panel'} size={30} fontSize={17}>
            {index + 1}
          </Badge>
        )}
      </span>
      <Glyph kind={node.kind} size={44} className={toneText[node.tone]} />
      <p className="text-[24px] leading-tight font-bold text-paper">{node.name}</p>
      <p className="text-[18px] text-muted">{node.sub}</p>
    </div>
  );
}

/** 0 到 1 的信心條，中間一條門檻線 */
function ConfidenceMeter({ value }: { value: number }) {
  const entered = useEntered();
  const pass = value >= THRESHOLD;

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline gap-5">
        <span className="text-[24px] text-muted">{FLOW_TEXT.meterLabel}</span>
        <span
          className={`font-display text-[48px] leading-none font-bold tabular-nums ${
            pass ? 'text-teal' : 'text-amber'
          }`}
        >
          {value.toFixed(2)}
        </span>
        <span className="text-[26px] font-bold text-paper">
          {FLOW_TEXT.meterVerdict(pass)}
        </span>
      </div>
      <div className="relative h-6 rounded-full border-frame border-line bg-panel">
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${
            pass ? 'bg-teal' : 'bg-amber'
          }`}
          style={{ width: `${(entered ? value : 0) * 100}%` }}
        />
        <div
          className="absolute -top-2 -bottom-2 w-1 rounded-full bg-paper"
          style={{ left: `calc(${THRESHOLD * 100}% - 2px)` }}
        />
      </div>
      <div className="relative h-7">
        <span
          className="absolute top-0 -translate-x-1/2 text-[20px] whitespace-nowrap text-muted"
          style={{ left: `${THRESHOLD * 100}%` }}
        >
          {FLOW_TEXT.meterTick}
        </span>
      </div>
    </div>
  );
}

/** 相關度長條：掛上去才從 0 長到分數 */
function ScoreBar({ score }: { score: number }) {
  const entered = useEntered();
  return (
    <div className="h-5 rounded-full border-frame border-line bg-panel-lift">
      <div
        className="h-full rounded-full bg-acid transition-[width] duration-700 ease-out motion-reduce:transition-none"
        style={{ width: `${(entered ? score : 0) * 100}%` }}
      />
    </div>
  );
}

/**
 * 下方卡片：這一步手上的資料。
 * 「第幾步、哪個元件」上面的節點卡與字幕已經講了，這裡整個寬度都給資料，字放大到 26–34。
 */
function StepData({ step, flow }: { step: number; flow: FlowCase }) {
  const pass = flow.confidence >= THRESHOLD;

  switch (step) {
    case 0:
      return (
        <div className="flex flex-col gap-6">
          <p className="text-[22px] text-muted">{flow.channel}</p>
          <p className="max-w-[1200px] self-start rounded-3xl rounded-bl-md bg-acid px-9 py-6 text-[34px] leading-snug font-semibold text-on-accent">
            {flow.question}
          </p>
          <p className="flex items-center gap-5 self-start rounded-xl border-l-[6px] border-l-amber tint-amber px-6 py-4 text-[26px] text-paper">
            <span className="shrink-0 font-bold">{FLOW_TEXT.offDuty}</span>
            {flow.waiting}
          </p>
        </div>
      );
    case 1:
      return (
        <div className="flex flex-col gap-6">
          <p className="text-[26px] text-muted">{FLOW_TEXT.contextLead}</p>
          <div className="grid grid-cols-3 gap-6">
            {flow.context.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border-frame border-line bg-panel px-8 py-6"
              >
                <p className="text-[21px] text-muted">{item.label}</p>
                <p className="mt-1 font-display text-[42px] leading-tight font-bold text-paper">
                  {item.value}
                </p>
                <p className="mt-1 text-[22px] text-muted">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      );
    case 2:
      return (
        <div className="flex flex-col gap-4">
          <DataRow label={FLOW_TEXT.maskLabel}>
            <span className="font-mono text-[28px] text-muted line-through">
              {FLOW_TEXT.maskBefore}
            </span>
            <span aria-hidden className="text-[28px] text-muted">
              →
            </span>
            <span className="font-mono text-[28px] font-semibold text-paper">
              {FLOW_TEXT.maskAfter}
            </span>
          </DataRow>
          <DataRow label={FLOW_TEXT.categoryLabel}>
            <Chip tone={flow.category.tone}>{flow.category.name}</Chip>
            <span className="text-[26px] text-muted">
              {FLOW_TEXT.categoryScore(flow.category.score)}
            </span>
          </DataRow>
          <DataRow label={FLOW_TEXT.flagLabel}>
            <Chip tone={flow.flag.tone}>{flow.flag.tag}</Chip>
            <span className="text-[26px] text-paper">{flow.flag.text}</span>
          </DataRow>
        </div>
      );
    case 3:
      return (
        <div className="flex flex-col gap-3">
          <p className="flex justify-between text-[20px] text-muted">
            <span>{FLOW_TEXT.docsLabel}</span>
            <span>{FLOW_TEXT.docsScore}</span>
          </p>
          {flow.docs.map((doc, index) => (
            <div
              key={doc.title}
              className="grid grid-cols-[520px_1fr_96px] items-center gap-8 rounded-xl border-frame border-line bg-panel px-7 py-3"
            >
              <p className="flex items-baseline gap-4">
                <span className="text-[28px] leading-snug font-bold text-paper">
                  ［{index + 1}］{doc.title}
                </span>
                <span className="text-[21px] text-muted">{doc.section}</span>
              </p>
              <ScoreBar score={doc.score} />
              <p className="text-right font-mono text-[28px] font-semibold text-paper tabular-nums">
                {doc.score.toFixed(2)}
              </p>
            </div>
          ))}
        </div>
      );
    case 4:
      return (
        <div className="flex flex-col gap-6">
          <div className="flex items-start gap-5">
            <AiAvatar size={64} />
            <div className="rounded-3xl rounded-tl-md border-frame border-line bg-panel px-8 py-4">
              <p className="text-[27px] leading-normal text-paper">
                <TailText text={flow.reply} />
              </p>
              <p className="mt-2 flex items-center gap-2 text-[20px] text-muted">
                {FLOW_TEXT.cites}
                {flow.cites.map((cite) => (
                  <Tag key={cite} tone="panel" size="sm">
                    {cite}
                  </Tag>
                ))}
              </p>
            </div>
          </div>
          <ConfidenceMeter value={flow.confidence} />
        </div>
      );
    default:
      return (
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-8">
            <Verdict kind={pass ? 'ok' : 'ask'} size="lg">
              {pass ? FLOW_TEXT.pass : FLOW_TEXT.handoff}
            </Verdict>
            <p className="min-w-0 text-[26px] leading-snug text-muted">
              <TailText text={flow.next} />
            </p>
          </div>
          <ConfidenceMeter value={flow.confidence} />
        </div>
      );
  }
}

function DataRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-6 rounded-xl border-frame border-line bg-panel px-7 py-3.5">
      <span className="w-[140px] shrink-0 text-[24px] font-semibold text-muted">{label}</span>
      {children}
    </div>
  );
}

export function AnswerFlowDemo() {
  const [caseId, setCaseId] = useState<CaseId>('easy');
  const stepper = useStepper(FLOW_NODES.length - 1, FLOW_HOLD);
  const flow = FLOW_CASES[caseId];
  const step = stepper.frame;

  const phases = FLOW_NODES.map((node, index) => ({
    name: node.phase,
    caption: flow.captions[index],
  }));

  const arrows: ArrowSpec[] = FLOW_NODES.slice(0, -1).map((_, index) => ({
    d: straight(
      [index * NODE_STEP + NODE_W + 8, NODE_Y + NODE_H / 2],
      [(index + 1) * NODE_STEP - 10, NODE_Y + NODE_H / 2],
    ),
    tone: index < step ? 'acid' : 'line',
    width: 4,
  }));

  const pickCase = (id: CaseId) => {
    if (id === caseId) return;
    setCaseId(id);
    stepper.replay();
  };

  return (
    <SceneFrame
      phases={phases}
      phase={step}
      run={stepper.run}
      onGo={stepper.go}
      onReplay={stepper.replay}
      width={CANVAS_W}
      height={CANVAS_H}
      label={FLOW_TEXT.sceneName(flow.question)}
      lead={
        <SegmentedSwitch
          label={FLOW_TEXT.caseName}
          options={CASE_OPTIONS}
          value={caseId}
          onChange={pickCase}
          className="mr-5"
        />
      }
    >
      {FLOW_NODES.map((item, index) => (
        <Place
          key={item.kind}
          x={index * NODE_STEP}
          y={NODE_Y}
          w={NODE_W}
          h={NODE_H}
          layer={2}
        >
          <FlowNodeCard
            node={item}
            index={index}
            state={index < step ? 'done' : index === step ? 'now' : 'todo'}
          />
        </Place>
      ))}

      <ArrowLayer width={CANVAS_W} height={CANVAS_H} arrows={arrows} layer={1} />

      {/* 指向目前節點的小三角，跟著步驟滑過去 */}
      <Mover
        pose={{
          x: step * NODE_STEP + NODE_W / 2 - CARET_W / 2,
          y: DETAIL_Y - CARET_H + 1,
        }}
        w={CARET_W}
        h={CARET_H}
        ms={500}
        layer={4}
      >
        <svg width={CARET_W} height={CARET_H} viewBox={`0 0 ${CARET_W} ${CARET_H}`} aria-hidden>
          <path d={`M0 ${CARET_H} L${CARET_W / 2} 1 L${CARET_W} ${CARET_H} Z`} fill="var(--color-acid)" />
        </svg>
      </Mover>

      {/* 第幾步、哪個元件，上面的節點卡與下面的字幕已經講了：這裡整個寬度都給「手上的資料」 */}
      <Place x={0} y={DETAIL_Y} w={CANVAS_W} h={CANVAS_H - DETAIL_Y} layer={3}>
        <div className="flex size-full rounded-2xl border-frame border-acid bg-panel-lift px-12 py-8">
          <FadeIn
            key={`${caseId}-${step}-data`}
            className="flex min-w-0 flex-1 flex-col justify-center"
          >
            <StepData step={step} flow={flow} />
          </FadeIn>
        </div>
      </Place>
    </SceneFrame>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 7 頁：時程
 * 十六週的甘特圖，點一個里程碑，下方顯示它的交付物與驗收標準。
 * ════════════════════════════════════════════════════════════ */

const WEEK_NUMBERS = Array.from({ length: WEEKS }, (_, index) => index + 1);
const weekGrid = { gridTemplateColumns: `repeat(${WEEKS}, minmax(0, 1fr))` };

export function TimelineDemo() {
  const [selected, setSelected] = useState(MILESTONES[1].id);
  const current = MILESTONES.find((item) => item.id === selected) ?? MILESTONES[0];

  return (
    <div className="flex size-full flex-col gap-6 pr-1.5 pb-1.5">
      <section
        aria-label={TIMELINE_TEXT.name}
        className="elevate shrink-0 rounded-2xl border-frame border-line bg-panel px-8 pt-5 pb-4"
      >
        {/* 表頭：月份與週次 */}
        <div className="grid grid-cols-[400px_1fr] pl-1.5">
          <p className="flex items-end pb-2 pl-4 font-display text-[18px] font-semibold text-faint">
            {TIMELINE_TEXT.milestoneHead}
          </p>
          <div>
            <div className="grid" style={weekGrid}>
              {MONTHS.map((month) => (
                <p
                  key={month.label}
                  style={{ gridColumn: `span ${month.weeks}` }}
                  className="border-l-2 border-line px-2 pb-1 font-display text-[20px] font-semibold whitespace-nowrap text-paper"
                >
                  {month.label}
                </p>
              ))}
            </div>
            <div className="grid" style={weekGrid}>
              {/* 假期那一週：灰欄從表頭就開始，標籤只寫在表頭，各列的灰欄不放字 */}
              {WEEK_NUMBERS.map((week) =>
                week === HOLIDAY_WEEK ? (
                  <p
                    key={week}
                    className="flex flex-col items-center rounded-t-md border-l border-line-soft bg-ink-soft pb-1 text-[16px] leading-tight text-muted tabular-nums"
                  >
                    <span>{TIMELINE_TEXT.week(week)}</span>
                    <span className="font-bold text-paper">{HOLIDAY_LABEL}</span>
                  </p>
                ) : (
                  <p
                    key={week}
                    className="flex items-start justify-center border-l border-line-soft pb-2 text-[16px] leading-tight text-faint tabular-nums"
                  >
                    {TIMELINE_TEXT.week(week)}
                  </p>
                ),
              )}
            </div>
          </div>
        </div>

        {/* 四個里程碑 */}
        <div className="flex flex-col gap-1">
          {MILESTONES.map((item) => {
            const on = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={on}
                onClick={() => setSelected(item.id)}
                className={`grid h-[76px] w-full grid-cols-[400px_1fr] rounded-xl border-l-[6px] text-left transition-colors duration-200 ${
                  on ? 'border-l-acid tint-acid' : 'border-l-transparent hover:bg-panel-lift'
                }`}
              >
                <span className="flex items-center gap-4 pl-4">
                  <Badge tone={item.tone} size={44} fontSize={18}>
                    {item.code}
                  </Badge>
                  <span className="flex flex-col">
                    <span className="text-[24px] leading-tight font-bold text-paper">
                      {item.name}
                    </span>
                    <span className="text-[18px] text-muted">{item.owner}</span>
                  </span>
                </span>
                <span className="relative block">
                  <span aria-hidden className="absolute inset-0 grid" style={weekGrid}>
                    {WEEK_NUMBERS.map((week) => (
                      <span
                        key={week}
                        className={`border-l border-line-soft ${
                          week === HOLIDAY_WEEK ? 'bg-ink-soft' : ''
                        }`}
                      />
                    ))}
                  </span>
                  <span
                    className={`absolute top-1/2 flex h-11 -translate-y-1/2 items-center rounded-lg px-4 text-[18px] font-bold whitespace-nowrap text-on-accent ${solidBg[item.tone]}`}
                    style={weekSpan(item.start, item.end, WEEKS)}
                  >
                    {item.dates}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-live="polite"
        className="elevate grid min-h-0 flex-1 grid-cols-[400px_1fr] gap-10 rounded-2xl border-frame border-line bg-panel px-10 py-7"
      >
        <FadeIn
          key={`${current.id}-head`}
          className="flex flex-col justify-center gap-3 border-r border-line pr-10"
        >
          <p className="flex items-center gap-3 text-[20px] text-muted">
            <Badge tone={current.tone} size={40} fontSize={17}>
              {current.code}
            </Badge>
            {TIMELINE_TEXT.span(current.start, current.end)}
          </p>
          <p className="font-display text-[38px] leading-tight font-bold text-paper">
            {current.name}
          </p>
          <p className="text-[20px] text-muted">
            {current.dates}・{current.owner}
          </p>
        </FadeIn>
        <FadeIn
          key={`${current.id}-body`}
          className="flex min-w-0 flex-col justify-center gap-4"
        >
          <SectionLabel>{TIMELINE_TEXT.deliverables}</SectionLabel>
          <ol className="grid grid-cols-3 gap-4">
            {current.deliverables.map((item, index) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-xl border-frame border-line bg-panel-lift px-5 py-4"
              >
                <Badge tone={current.tone} size={32} fontSize={17}>
                  {index + 1}
                </Badge>
                <span className="text-[22px] leading-snug text-paper">
                  <TailText text={item} />
                </span>
              </li>
            ))}
          </ol>
          <p className="flex items-center gap-4 rounded-xl border-l-[6px] border-l-acid bg-highlight px-5 py-3 text-[22px] font-semibold text-paper">
            <span className="shrink-0 font-display text-[19px] font-bold">
              {TIMELINE_TEXT.acceptance}
            </span>
            {current.acceptance}
          </p>
        </FadeIn>
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 9 頁：風險與對策
 * 切換「執行對策前／後」，等級用實心狀態圓章重新蓋一次。
 * ════════════════════════════════════════════════════════════ */

function LevelMark({
  level,
  size = 40,
  word = true,
  pop = false,
  delay = 0,
}: {
  level: RiskLevel;
  size?: number;
  word?: boolean;
  pop?: boolean;
  delay?: number;
}) {
  const look = riskLook[level];
  return (
    <StatusMark
      kind={look.kind}
      danger={look.danger}
      size={size}
      word={word ? look.word : false}
      wordSize={22}
      pop={pop}
      delay={delay}
    />
  );
}

export function RiskDemo() {
  const [view, setView] = useState<RiskView>('before');
  const after = view === 'after';
  const levelOf = (index: number) => (after ? RISKS[index].after : RISKS[index].before);
  const count = (level: RiskLevel) =>
    RISKS.filter((_, index) => levelOf(index) === level).length;

  return (
    <div className="flex size-full flex-col gap-5 pr-1.5 pb-1.5">
      <div className="flex shrink-0 items-center gap-6">
        <SegmentedSwitch
          label={RISK_TEXT.viewsName}
          options={RISK_VIEWS}
          value={view}
          onChange={setView}
        />
        <div className="ml-auto flex items-center gap-8" aria-live="polite">
          {RISK_LEVELS.map((level) => (
            <span key={level} className="inline-flex items-center gap-3">
              <LevelMark level={level} size={34} word={false} />
              <span className="text-[22px] font-bold text-paper tabular-nums">
                {RISK_TEXT.count(riskLook[level].word, count(level))}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="elevate min-h-0 flex-1 rounded-2xl border-frame border-line bg-panel px-6 py-3">
        <table className="h-full w-full border-collapse text-left">
          <thead>
            <tr className="h-0">
              {RISK_TEXT.columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="border-b-2 border-line px-4 pt-2 pb-3 font-display text-[18px] font-semibold tracking-[0.12em] text-faint"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RISKS.map((row, index) => {
              const level = levelOf(index);
              return (
                <tr key={row.risk} className="border-b border-line-soft last:border-b-0">
                  <th
                    scope="row"
                    className="w-[300px] px-4 py-3 text-[24px] leading-snug font-bold text-paper"
                  >
                    <TailText text={row.risk} />
                  </th>
                  <td className="w-[380px] px-4 py-3 text-[21px] leading-snug text-muted">
                    <TailText text={row.impact} />
                  </td>
                  <td className="w-[220px] px-4 py-3">
                    <span className="inline-flex items-center gap-3">
                      {after && (
                        <>
                          <span role="img" aria-label={RISK_TEXT.was(riskLook[row.before].word)}>
                            <span aria-hidden>
                              <LevelMark level={row.before} size={28} word={false} />
                            </span>
                          </span>
                          <span aria-hidden className="text-[22px] text-muted">
                            →
                          </span>
                        </>
                      )}
                      <LevelMark
                        key={`${view}-${index}`}
                        level={level}
                        pop
                        delay={index * 110}
                      />
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[21px] leading-snug text-paper">
                    <TailText text={row.action} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="flex shrink-0 items-center gap-8 text-[19px] text-muted">
        {RISK_LEVELS.map((level) => (
          <span key={level} className="inline-flex items-center gap-2">
            <LevelMark level={level} size={26} word={false} />
            {riskLook[level].word}：{riskLook[level].meaning}
          </span>
        ))}
      </p>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 8 頁（左欄）：預算明細表
 * 金額欄靠右、等寬數字、一律寫到小數一位，小數點才會上下對齊；
 * 合計列上方一條粗線、整列加粗，一眼看得出是總數。
 * ════════════════════════════════════════════════════════════ */

export function BudgetTableDemo() {
  const head =
    'border-b-2 border-line px-5 pt-3 pb-3 font-display text-[18px] font-semibold tracking-[0.12em] text-faint';

  return (
    <div className="flex size-full flex-col gap-4 pr-1.5 pb-1.5">
      <div className="elevate min-h-0 flex-1 rounded-2xl border-frame border-line bg-panel px-6 py-3">
        <table className="h-full w-full border-collapse text-left">
          <thead>
            <tr className="h-0">
              <th scope="col" className={head}>
                {BUDGET_TEXT.columns[0]}
              </th>
              <th scope="col" className={head}>
                {BUDGET_TEXT.columns[1]}
              </th>
              <th scope="col" className={`${head} text-right`}>
                {BUDGET_TEXT.columns[2]}
              </th>
            </tr>
          </thead>
          <tbody>
            {BUDGET.map((item) => (
              <tr key={item.name} className="border-b border-line-soft">
                <th
                  scope="row"
                  className="w-[300px] px-5 text-[24px] leading-snug font-bold text-paper"
                >
                  {item.name}
                </th>
                <td className="px-5 text-[21px] leading-snug text-muted">
                  <TailText text={item.detail} />
                </td>
                <td className="w-[200px] px-5 text-right text-[26px] font-semibold text-paper tabular-nums">
                  {formatAmount(item.amount)}
                </td>
              </tr>
            ))}
            <tr className="border-t-[3px] border-paper">
              <th scope="row" className="px-5 text-[26px] font-bold text-paper">
                {BUDGET_TEXT.totalLabel}
              </th>
              <td className="px-5 text-[21px] text-muted">{BUDGET_TEXT.totalNote}</td>
              <td className="px-5 text-right font-display text-[34px] font-bold text-acid tabular-nums">
                {formatAmount(BUDGET_TOTAL)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="shrink-0 text-[19px] text-muted">{BUDGET_NOTE}</p>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
 * 第 10 頁：請求決策
 * 整份提案最重要的一頁：大標 + 兩張並排的決議卡。
 * 決議本身是 32px 粗體，不是灰色說明字；卡片左邊 6px 實心粗條。
 * ════════════════════════════════════════════════════════════ */

export function DecisionDemo() {
  return (
    <div className="flex size-full flex-col justify-center gap-14 pr-1.5 pb-1.5 pl-2">
      <div>
        <p className="kicker-prefix font-display text-[24px] font-semibold tracking-[0.16em] text-acid">
          {DECISION.kicker}
        </p>
        <h2 className="mt-6 font-display text-[92px] leading-[1.1] font-bold tracking-tight text-paper">
          {DECISION.heading}
        </h2>
      </div>

      <ol className="grid grid-cols-2 gap-10">
        {DECISION.items.map((item, index) => (
          <li
            key={item.title}
            className="elevate flex items-start gap-10 rounded-2xl border-frame border-l-[6px] border-line border-l-acid bg-panel px-12 py-12"
          >
            <span className="w-[64px] shrink-0 font-display text-[96px] leading-[0.85] font-bold text-acid tabular-nums">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[42px] leading-snug font-bold text-paper">
                <TailText text={item.title} />
              </p>
              <p className="mt-4 text-[26px] leading-snug text-muted">
                <TailText text={item.detail} />
              </p>
              <p className="mt-7 border-t border-line-soft pt-5 text-[24px] font-semibold text-muted">
                {item.who}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="text-[26px] text-muted">{DECISION.next}</p>
    </div>
  );
}

