/**
 * 第 3 頁的工作流圖解。字（包括 <title>）在 demo-data.ts 的 WORKFLOW_*，這裡只管位置。
 *
 * 圖解慣例（每一套主題都適用）：
 * - 不畫背景，讓面板的 bg-panel 透出來
 * - 顏色一律 var(--color-*)，換主題圖解自動換色
 * - 所有文字直接壓在面板上量對比（稽核就是這樣量的），
 *   所以不在實心色塊上放白字：號碼用「描邊圓圈 + 強調色字」
 * - 座標是 viewBox 的單位，整張圖會等比縮放到面板寬度；字最小 19
 */
import type { Tone } from '../../../components/demo-kit';
import { toneVar } from '../../../components/demo-kit';
import {
  WORKFLOW_GATES,
  WORKFLOW_LOOPS,
  WORKFLOW_STAGES,
  WORKFLOW_TITLE,
} from './demo-data';

/* 版面常數：五張卡片橫排，下面兩條回頭的路 */
const VIEW_W = 1720;
const VIEW_H = 624;
const CARD_W = 270;
const CARD_H = 290;
const GAP = 85;
const X0 = 15;
const CARD_Y = 96;
const CARD_BOTTOM = CARD_Y + CARD_H;
const MID_Y = CARD_Y + CARD_H / 2;
const LOOP_Y = 580;

const cardX = (i: number) => X0 + i * (CARD_W + GAP);
const cardCenter = (i: number) => cardX(i) + CARD_W / 2;
/** 兩張卡片中間的縫 */
const gapCenter = (after: number) => cardX(after) + CARD_W + GAP / 2;

/** 中文字寬估算：CJK 一個字一格，英數半格 */
function textWidth(text: string, size: number) {
  return [...text].reduce(
    (sum, ch) => sum + (/[\x20-\x7e]/.test(ch) ? 0.56 : 1) * size,
    0,
  );
}

/** 不透明的淡色底（跟 tint-* utility 同一個配方） */
const tint = (tone: Tone) =>
  `color-mix(in srgb, ${toneVar(tone)} 14%, var(--color-panel))`;

function Pill({
  x,
  y,
  text,
  tone,
  size = 20,
}: {
  x: number;
  y: number;
  text: string;
  tone: Tone;
  size?: number;
}) {
  const w = textWidth(text, size) + 44;
  const h = size + 22;
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={h / 2}
        fill="var(--color-panel)"
        stroke={toneVar(tone)}
        strokeWidth={2.5}
      />
      <text
        x={x}
        y={y + size * 0.36}
        textAnchor="middle"
        fill={toneVar(tone)}
        fontSize={size}
        fontWeight={700}
      >
        {text}
      </text>
    </g>
  );
}

function StageCard({ index }: { index: number }) {
  const stage = WORKFLOW_STAGES[index];
  const x = cardX(index);
  const color = toneVar(stage.tone);
  const clipId = `workflow-card-${index}`;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={CARD_Y} width={CARD_W} height={CARD_H} rx={22} />
        </clipPath>
      </defs>
      <rect
        x={x}
        y={CARD_Y}
        width={CARD_W}
        height={CARD_H}
        rx={22}
        fill="var(--color-panel)"
      />
      {/* 頂端一條實心色帶：每個階段的顏色 */}
      <rect
        x={x}
        y={CARD_Y}
        width={CARD_W}
        height={10}
        fill={color}
        clipPath={`url(#${clipId})`}
      />
      <rect
        x={x}
        y={CARD_Y}
        width={CARD_W}
        height={CARD_H}
        rx={22}
        fill="none"
        stroke={color}
        strokeWidth={2.5}
      />

      {/* 號碼：描邊圓 + 強調色字 */}
      <circle
        cx={x + 52}
        cy={CARD_Y + 60}
        r={28}
        fill="var(--color-panel)"
        stroke={color}
        strokeWidth={3}
      />
      <text
        x={x + 52}
        y={CARD_Y + 70}
        textAnchor="middle"
        fill={color}
        fontSize={28}
        fontWeight={700}
        className="font-display"
      >
        {index + 1}
      </text>
      <text
        x={x + 96}
        y={CARD_Y + 74}
        fill="var(--color-paper)"
        fontSize={40}
        fontWeight={700}
        className="font-display"
      >
        {stage.name}
      </text>

      <line
        x1={x + 24}
        x2={x + CARD_W - 24}
        y1={CARD_Y + 112}
        y2={CARD_Y + 112}
        stroke="var(--color-line-soft)"
        strokeWidth={2}
      />
      {stage.lines.map((line, i) => (
        <text
          key={line}
          x={x + 26}
          y={CARD_Y + 156 + i * 36}
          fill="var(--color-muted)"
          fontSize={22}
        >
          {line}
        </text>
      ))}

      {/* 誰負責：淡色底 + 實心描邊 + 字，不只靠顏色 */}
      <rect
        x={x + 24}
        y={CARD_Y + 224}
        width={CARD_W - 48}
        height={44}
        rx={22}
        style={{ fill: tint(stage.tone) }}
        stroke={color}
        strokeWidth={2}
      />
      <text
        x={x + CARD_W / 2}
        y={CARD_Y + 253}
        textAnchor="middle"
        fill="var(--color-paper)"
        fontSize={20}
        fontWeight={700}
      >
        {stage.owner}
      </text>
    </g>
  );
}

/** 需求 → 規劃 → 實作 → 驗證 → 回顧，兩道關卡、兩條回頭的路 */
export function WorkflowDiagram() {
  const last = WORKFLOW_STAGES.length - 1;
  const retryFrom = cardCenter(3);
  const retryTo = cardCenter(2);
  const retryBottom = CARD_BOTTOM + 70;

  return (
    <svg
      width={VIEW_W}
      height={VIEW_H}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
    >
      <title>{WORKFLOW_TITLE}</title>
      <defs>
        {(['muted', 'coral', 'acid'] as const).map((name) => (
          <marker
            key={name}
            id={`workflow-head-${name}`}
            markerWidth={10}
            markerHeight={10}
            refX={7}
            refY={5}
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M0,1 L8,5 L0,9 z" fill={`var(--color-${name})`} />
          </marker>
        ))}
      </defs>

      {/* 關卡：垂直虛線 + 頂端膠囊 */}
      {WORKFLOW_GATES.map((gate) => {
        const x = gapCenter(gate.after);
        return (
          <g key={gate.text}>
            <line
              x1={x}
              x2={x}
              y1={56}
              y2={CARD_BOTTOM + 18}
              stroke="var(--color-amber)"
              strokeWidth={3}
              strokeDasharray="8 7"
            />
            <Pill x={x} y={32} text={gate.text} tone="amber" />
          </g>
        );
      })}

      {/* 往前的箭頭：實線 */}
      {WORKFLOW_STAGES.slice(0, last).map((stage, i) => (
        <line
          key={stage.name}
          x1={cardX(i) + CARD_W + 10}
          x2={cardX(i + 1) - 14}
          y1={MID_Y}
          y2={MID_Y}
          stroke="var(--color-muted)"
          strokeWidth={3}
          markerEnd="url(#workflow-head-muted)"
        />
      ))}

      {WORKFLOW_STAGES.map((stage, i) => (
        <StageCard key={stage.name} index={i} />
      ))}

      {/* 回頭的路：虛線。驗證沒過 → 實作 */}
      <path
        d={`M ${retryFrom} ${CARD_BOTTOM + 8} C ${retryFrom} ${retryBottom + 24}, ${retryTo} ${retryBottom + 24}, ${retryTo} ${CARD_BOTTOM + 14}`}
        fill="none"
        stroke="var(--color-coral)"
        strokeWidth={3}
        strokeDasharray="9 7"
        markerEnd="url(#workflow-head-coral)"
      />
      <Pill
        x={(retryFrom + retryTo) / 2}
        y={retryBottom + 4}
        text={WORKFLOW_LOOPS.retry}
        tone="coral"
        size={19}
      />

      {/* 回顧 → 下一輪的需求 */}
      <path
        d={`M ${cardCenter(last)} ${CARD_BOTTOM + 8} V ${LOOP_Y - 28} Q ${cardCenter(last)} ${LOOP_Y} ${cardCenter(last) - 28} ${LOOP_Y} H ${cardCenter(0) + 28} Q ${cardCenter(0)} ${LOOP_Y} ${cardCenter(0)} ${LOOP_Y - 28} V ${CARD_BOTTOM + 14}`}
        fill="none"
        stroke="var(--color-acid)"
        strokeWidth={3}
        strokeDasharray="9 7"
        markerEnd="url(#workflow-head-acid)"
      />
      <Pill
        x={(cardCenter(0) + cardCenter(last)) / 2}
        y={LOOP_Y}
        text={WORKFLOW_LOOPS.next}
        tone="acid"
      />
    </svg>
  );
}
