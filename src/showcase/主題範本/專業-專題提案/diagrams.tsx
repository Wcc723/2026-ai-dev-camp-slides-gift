import { useId } from 'react';
import {
  ARCH_TEXT,
  BUDGET,
  BUDGET_TEXT,
  BUDGET_TOTAL,
  FLOW_NODES,
  budgetShare,
} from './proposal-data';
import { GlyphPaths } from './glyphs';
import { ringSegments } from './look';

/**
 * 第 5 頁：解決方案架構。
 *
 * 圖解慣例（跟〈版型示範〉一樣）：
 * - 不畫背景，讓面板底色透出來；顏色一律 var(--color-*)，換主題自動跟著換
 * - 文字最小 16（viewBox 座標）；文字只壓在面板底色上，不壓在實心色塊上
 * - 去程實線、回程虛線：線的樣式本身就是訊號，不只靠顏色
 *
 * 版面是「蛇形」兩列：上排左到右、右邊往下、下排右到左。
 * 節點名稱與技術選型來自 proposal-data.ts 的 FLOW_NODES，箭頭旁的字、知識來源、圖例在 ARCH_TEXT，
 * 改那裡這張圖就跟著改；這個檔案只管位置。
 */

const W = 960;
const H = 640;
const NODE_W = 250;
const NODE_H = 132;

/** FLOW_NODES 的順序：使用者、前台、API、知識庫檢索、AI 回覆、人工覆核 */
const NODE_POS: readonly (readonly [number, number])[] = [
  [20, 60],
  [355, 60],
  [690, 60],
  [690, 352],
  [355, 352],
  [20, 352],
];

const display = { fontFamily: 'var(--font-display)' };

type LineTone = 'acid' | 'teal' | 'coral' | 'muted';

function ArchNode({ index }: { index: number }) {
  const node = FLOW_NODES[index];
  const [x, y] = NODE_POS[index];
  const color = `var(--color-${node.tone})`;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={NODE_W}
        height={NODE_H}
        rx={10}
        fill="var(--color-panel)"
        stroke={color}
        strokeWidth={2.5}
      />
      <circle cx={x + 46} cy={y + NODE_H / 2} r={28} fill={color} fillOpacity={0.12} />
      <GlyphPaths kind={node.kind} x={x + 30} y={y + NODE_H / 2 - 16} size={32} color={color} />
      <text
        x={x + 88}
        y={y + 60}
        fill="var(--color-paper)"
        fontSize={26}
        fontWeight={700}
        style={display}
      >
        {node.name}
      </text>
      <text x={x + 88} y={y + 94} fill="var(--color-muted)" fontSize={18}>
        {node.sub}
      </text>
    </g>
  );
}

export function ArchitectureDiagram() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const marker = (tone: LineTone) => `url(#${uid}-${tone})`;

  /** 一條箭頭 + 旁邊的標籤 */
  const line = (
    key: string,
    d: string,
    tone: LineTone,
    label: { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end' },
    dashed = false,
  ) => (
    <g key={key}>
      <path
        d={d}
        fill="none"
        stroke={`var(--color-${tone})`}
        strokeWidth={3}
        strokeDasharray={dashed ? '9 7' : undefined}
        markerEnd={marker(tone)}
      />
      <text
        x={label.x}
        y={label.y}
        textAnchor={label.anchor ?? 'middle'}
        fill={`var(--color-${tone})`}
        fontSize={18}
        fontWeight={600}
      >
        {label.text}
      </text>
    </g>
  );

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img">
      <title>{ARCH_TEXT.title}</title>
      <defs>
        {(['acid', 'teal', 'coral', 'muted'] as const).map((tone) => (
          <marker
            key={tone}
            id={`${uid}-${tone}`}
            viewBox="0 0 10 10"
            refX={7}
            refY={5}
            markerWidth={4}
            markerHeight={4}
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill={`var(--color-${tone})`} />
          </marker>
        ))}
      </defs>

      {/* 去程：問題一路往下送 */}
      {line('ask', 'M 276 126 L 343 126', 'acid', { x: 312, y: 110, text: ARCH_TEXT.ask })}
      {line('forward', 'M 611 126 L 678 126', 'acid', { x: 647, y: 110, text: ARCH_TEXT.forward })}
      {line('query', 'M 815 198 L 815 340', 'acid', { x: 830, y: 276, text: ARCH_TEXT.query, anchor: 'start' })}
      {line('docs', 'M 684 418 L 617 418', 'acid', { x: 650, y: 402, text: ARCH_TEXT.docs })}
      {line('handoff', 'M 349 418 L 282 418', 'coral', { x: 315, y: 402, text: ARCH_TEXT.handoff })}

      {/* 回程：回覆送回客人（虛線） */}
      {line(
        'reply',
        'M 480 346 L 480 210',
        'teal',
        { x: 496, y: 284, text: ARCH_TEXT.reply, anchor: 'start' },
        true,
      )}
      {line(
        'human-reply',
        'M 145 346 L 145 210',
        'teal',
        { x: 161, y: 284, text: ARCH_TEXT.humanReply, anchor: 'start' },
        true,
      )}

      {/* 知識來源每晚同步進知識庫 */}
      {line(
        'sync',
        'M 815 546 L 815 498',
        'muted',
        { x: 800, y: 528, text: ARCH_TEXT.sync, anchor: 'end' },
      )}
      <rect
        x={690}
        y={552}
        width={NODE_W}
        height={76}
        rx={10}
        fill="var(--color-ink-soft)"
        stroke="var(--color-line)"
        strokeWidth={2}
      />
      <text x={712} y={584} fill="var(--color-paper)" fontSize={21} fontWeight={700} style={display}>
        {ARCH_TEXT.source}
      </text>
      <text x={712} y={612} fill="var(--color-muted)" fontSize={17}>
        {ARCH_TEXT.sourceNote}
      </text>

      {FLOW_NODES.map((node, index) => (
        <ArchNode key={node.kind} index={index} />
      ))}

      {/* 圖例 */}
      <g fontSize={18}>
        <path d="M 20 596 L 60 596" stroke="var(--color-acid)" strokeWidth={3} />
        <text x={70} y={602} fill="var(--color-muted)">
          {ARCH_TEXT.legendForward}
        </text>
        <path
          d="M 196 596 L 236 596"
          stroke="var(--color-teal)"
          strokeWidth={3}
          strokeDasharray="9 7"
        />
        <text x={246} y={602} fill="var(--color-muted)">
          {ARCH_TEXT.legendReply}
        </text>
        <path d="M 390 596 L 430 596" stroke="var(--color-coral)" strokeWidth={3} />
        <text x={440} y={602} fill="var(--color-muted)">
          {ARCH_TEXT.legendHandoff}
        </text>
      </g>
    </svg>
  );
}

/**
 * 第 8 頁（右欄）：預算組成的圓環圖。
 *
 * 資料來自 proposal-data.ts 的 BUDGET，改金額圖就跟著改。
 * 每一段是一個只畫邊的圓，用 stroke-dasharray 切出長度、dashoffset 決定起點，
 * 不用算三角函數。顏色只當分組，名稱與百分比一定印在圖例上。
 */
const DONUT = { cx: 300, cy: 262, r: 168, stroke: 58, gap: 5 };
const LEGEND_Y = 498;
const LEGEND_ROW = 36;

export function BudgetDiagram() {
  const circumference = 2 * Math.PI * DONUT.r;
  const rings = ringSegments(
    BUDGET.map((item) => item.amount),
    circumference,
  );
  const segments = BUDGET.map((item, index) => ({ item, ...rings[index] }));
  const height = LEGEND_Y + (BUDGET.length - 1) * LEGEND_ROW + 24;

  return (
    <svg width={600} height={height} viewBox={`0 0 600 ${height}`} role="img">
      <title>
        {BUDGET_TEXT.ringTitle}
        {BUDGET.map((item) => `${item.name} ${budgetShare(item.amount)}%`).join('、')}
      </title>

      <g transform={`rotate(-90 ${DONUT.cx} ${DONUT.cy})`}>
        {segments.map(({ item, length, start: offset }) => (
          <circle
            key={item.name}
            cx={DONUT.cx}
            cy={DONUT.cy}
            r={DONUT.r}
            fill="none"
            stroke={`var(--color-${item.tone})`}
            strokeWidth={DONUT.stroke}
            strokeDasharray={`${Math.max(length - DONUT.gap, 1)} ${circumference}`}
            strokeDashoffset={-offset}
          />
        ))}
      </g>

      <text
        x={DONUT.cx}
        y={DONUT.cy - 44}
        textAnchor="middle"
        fill="var(--color-muted)"
        fontSize={20}
      >
        {BUDGET_TEXT.ringTop}
      </text>
      <text
        x={DONUT.cx}
        y={DONUT.cy + 22}
        textAnchor="middle"
        fill="var(--color-paper)"
        fontSize={64}
        fontWeight={700}
        style={display}
      >
        {BUDGET_TOTAL} {BUDGET_TEXT.ringUnit}
      </text>
      <text
        x={DONUT.cx}
        y={DONUT.cy + 62}
        textAnchor="middle"
        fill="var(--color-muted)"
        fontSize={20}
      >
        {BUDGET_TEXT.ringBottom}
      </text>

      {BUDGET.map((item, index) => {
        const y = LEGEND_Y + index * LEGEND_ROW;
        return (
          <g key={item.name}>
            <rect
              x={70}
              y={y - 16}
              width={20}
              height={20}
              rx={4}
              fill={`var(--color-${item.tone})`}
            />
            <text x={104} y={y} fill="var(--color-paper)" fontSize={21}>
              {item.name}
            </text>
            <text
              x={520}
              y={y}
              textAnchor="end"
              fill="var(--color-paper)"
              fontSize={21}
              fontWeight={700}
            >
              {budgetShare(item.amount)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
