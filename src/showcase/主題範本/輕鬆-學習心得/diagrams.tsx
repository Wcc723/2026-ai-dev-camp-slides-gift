import { NEXT_STEPS } from './content';
import { smoothPath } from './curve';

/*
 * 第 9 頁右欄的路線圖。字（包括 <title>）都在 content.ts 的 NEXT_STEPS，這裡只管位置。
 *
 * 圖解慣例（跟〈版型示範〉一樣）：
 * - 不畫背景矩形，讓面板的 bg-panel 透出來
 * - 顏色一律 var(--color-*)，換主題自動跟著換
 * - 文字最小 16；稽核拿 SVG 文字跟「外面那塊面板」比對比，所以字色只用 paper / muted / 強調色
 */

/** 一張站牌卡片的大小 */
const CARD = { w: 360, h: 96 };

/**
 * 三站的位置：node 是路上的圓點，card 是旁邊的卡片左上角。
 * 路從左下（現在）往右上（終點旗子）走，卡片左右交錯放，不壓到路。
 */
const STOPS = [
  { node: [300, 520], card: [352, 474] },
  { node: [470, 398], card: [52, 330] },
  { node: [640, 276], card: [216, 196] },
] as const;

const START = [92, 628] as const;
const FLAG = [748, 160] as const;

/** 接下來 30 天的路線圖：現在 → 三站 → 終點旗子 */
export function NextStepsDiagram() {
  const road = smoothPath([START, ...STOPS.map((stop) => stop.node), FLAG]);

  return (
    <svg width={820} height={700} viewBox="0 0 820 700" role="img">
      <title>
        {NEXT_STEPS.diagramName(
          NEXT_STEPS.stops.map((stop) => `${stop.days} ${stop.text}`).join('，'),
        )}
      </title>

      <text x={40} y={70} fill="var(--color-paper)" fontSize={38} fontWeight={700}>
        {NEXT_STEPS.title}
      </text>
      <text x={40} y={110} fill="var(--color-muted)" fontSize={22}>
        {NEXT_STEPS.sub}
      </text>

      {/* 路：底下一條粗的淡色路面，上面一條強調色的虛線 */}
      <path
        d={road}
        fill="none"
        stroke="var(--color-line-soft)"
        strokeWidth={30}
        strokeLinecap="round"
      />
      <path
        d={road}
        fill="none"
        stroke="var(--color-acid)"
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray="2 14"
      />

      {/* 起點 */}
      <circle
        cx={START[0]}
        cy={START[1]}
        r={18}
        fill="var(--color-teal)"
        stroke="var(--color-paper)"
        strokeWidth={3}
      />
      <text
        x={START[0] - 34}
        y={START[1] + 58}
        fill="var(--color-paper)"
        fontSize={23}
        fontWeight={700}
      >
        {NEXT_STEPS.start}
      </text>

      {/* 三站 */}
      {STOPS.map((stop, i) => {
        const info = NEXT_STEPS.stops[i];
        if (!info) return null;
        const [nx, ny] = stop.node;
        const [cx, cy] = stop.card;
        return (
          <g key={info.days}>
            <circle
              cx={nx}
              cy={ny}
              r={24}
              fill="var(--color-panel)"
              stroke="var(--color-acid)"
              strokeWidth={5}
            />
            <text
              x={nx}
              y={ny + 8}
              textAnchor="middle"
              fill="var(--color-acid)"
              fontSize={23}
              fontWeight={700}
            >
              {i + 1}
            </text>
            <rect
              x={cx}
              y={cy}
              width={CARD.w}
              height={CARD.h}
              rx={18}
              fill="var(--color-ink-soft)"
              stroke="var(--color-line)"
              strokeWidth={2}
            />
            <text
              x={cx + 24}
              y={cy + 36}
              fill="var(--color-acid)"
              fontSize={19}
              fontWeight={700}
            >
              {info.days}
            </text>
            <text
              x={cx + 24}
              y={cy + 72}
              fill="var(--color-paper)"
              fontSize={25}
              fontWeight={700}
            >
              {info.text}
            </text>
          </g>
        );
      })}

      {/* 終點旗子 */}
      <line
        x1={FLAG[0]}
        y1={FLAG[1]}
        x2={FLAG[0]}
        y2={FLAG[1] - 92}
        stroke="var(--color-paper)"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d={`M${FLAG[0]},${FLAG[1] - 90} L${FLAG[0] + 54},${FLAG[1] - 72} L${FLAG[0]},${FLAG[1] - 54} Z`}
        fill="var(--color-highlight)"
        stroke="var(--color-paper)"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={FLAG[0]} cy={FLAG[1]} r={9} fill="var(--color-paper)" />
      <text
        x={FLAG[0] - 16}
        y={FLAG[1] - 64}
        textAnchor="end"
        fill="var(--color-paper)"
        fontSize={26}
        fontWeight={700}
      >
        {NEXT_STEPS.goal}
      </text>
    </svg>
  );
}
