import { useId, type ReactNode } from 'react';
import { prefersReducedMotion, useEntered } from './motion';
import { solidBg, solidFrame, thinFrame, type Tone } from './tones';

/**
 * ArrowLayer：疊在整張畫布上的一層 SVG 箭頭（座標就是畫布座標，不吃點擊）。
 * ArrowLabel：箭頭旁邊的 HTML 小膠囊標籤。
 *
 * 何時用：圖解、概念動畫裡「誰流向誰」「這一段指到那一段」。路徑用 paths.ts 的
 * straight / bezier / leader / elbow / sCurve 產生。
 * 何時不要用：
 * - 兩個並排的卡片之間只是「下一步」→ 直接放一個 → 字元或 PhaseBar，不必開一層 SVG
 * - 座標要量 DOM 才知道 → 先把版面改成固定座標（舞台是縮放的，量到的數字不可靠）
 *
 *   <ArrowLayer width={1600} height={560} show={frame >= 1}
 *     arrows={[{ d: bezier([300, 200], [900, 200], -60), tone: 'teal' },
 *              { d: leader([900, 260], [1200, 380]), style: 'dashed', tone: 'coral' }]}>
 *     <ArrowLabel x={600} y={130}>讀取</ArrowLabel>
 *   </ArrowLayer>
 *
 * 線的慣例：去程實線、回程或「沒接上」用 dashed／dotted（樣式本身就是訊號，不只靠顏色）。
 * 箭頭尖會超出終點約 4px，終點離目標框留 6–8px。
 */

export type ArrowTone = Tone | 'paper' | 'muted' | 'faint' | 'line';

export interface ArrowSpec {
  /** SVG path 的 d，用 paths.ts 產生 */
  d: string;
  /** 顏色，預設 acid */
  tone?: ArrowTone;
  /** 實線、虛線、圓點虛線 */
  style?: 'solid' | 'dashed' | 'dotted';
  /** 箭頭尖，預設 true */
  head?: boolean;
  /** 線寬，預設 4 */
  width?: number;
  /** 從起點畫到終點（只對實線有效；畫完箭頭尖才出現） */
  draw?: boolean;
}

export interface SvgLabel {
  x: number;
  y: number;
  text: string;
  /** 文字色，預設 paper（不能用 line） */
  tone?: Exclude<ArrowTone, 'line'>;
  /** 字級，最小 16，預設 19 */
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
}

const dash: Record<NonNullable<ArrowSpec['style']>, string | undefined> = {
  solid: undefined,
  dashed: '14 10',
  dotted: '0 11',
};

export function ArrowLayer({
  width,
  height,
  arrows,
  labels = [],
  show = true,
  delay = 0,
  drawMs = 700,
  layer = 5,
  className = '',
  children,
}: {
  /** 畫布的寬高（跟 SceneFrame 的 width/height 一樣） */
  width: number;
  height: number;
  arrows: readonly ArrowSpec[];
  /** 直接畫在 SVG 裡的字（自帶一圈 panel 色的外框，壓在線上也看得清楚） */
  labels?: readonly SvgLabel[];
  /** 整層淡入淡出 */
  show?: boolean;
  delay?: number;
  /** draw 的箭頭畫多久 */
  drawMs?: number;
  layer?: number;
  className?: string;
  /** HTML 標籤（ArrowLabel），跟著這一層一起淡入淡出 */
  children?: ReactNode;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const entered = useEntered();
  const reduced = prefersReducedMotion();
  const drawn = show && entered;
  const tones = [...new Set(arrows.map((a) => a.tone ?? 'acid'))];

  return (
    <div
      className={`pointer-events-none absolute top-0 left-0 ${className}`}
      style={{
        width,
        height,
        zIndex: layer,
        opacity: show ? 1 : 0,
        transition: reduced
          ? 'none'
          : `opacity 450ms ease ${show ? delay : 0}ms`,
      }}
      aria-hidden
    >
      <svg
        className="absolute inset-0 overflow-visible"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      >
        <defs>
          {tones.map((tone) => (
            <marker
              key={tone}
              id={`${uid}-${tone}`}
              viewBox="0 0 10 10"
              refX={7}
              refY={5}
              markerWidth={3.6}
              markerHeight={3.6}
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={`var(--color-${tone})`} />
            </marker>
          ))}
        </defs>
        {arrows.map((arrow, i) => {
          const tone = arrow.tone ?? 'acid';
          const stroke = `var(--color-${tone})`;
          const head = arrow.head ?? true;
          const style = arrow.style ?? 'solid';
          const draw = arrow.draw && style === 'solid';
          const marker = head ? `url(#${uid}-${tone})` : undefined;
          return (
            <g key={`${i}-${arrow.d}`}>
              <path
                d={arrow.d}
                fill="none"
                stroke={stroke}
                strokeWidth={arrow.width ?? 4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={draw ? '1 1' : dash[style]}
                pathLength={draw ? 1 : undefined}
                markerEnd={draw ? undefined : marker}
                style={
                  draw
                    ? {
                        strokeDashoffset: drawn ? 0 : 1,
                        transition: reduced
                          ? 'none'
                          : `stroke-dashoffset ${drawMs}ms ease-in-out ${delay}ms`,
                      }
                    : undefined
                }
              />
              {/* 畫線的箭頭：箭頭尖另外一條（看不見的線只帶 marker），畫完才出現 */}
              {draw && head && (
                <path
                  d={arrow.d}
                  fill="none"
                  stroke="none"
                  strokeWidth={arrow.width ?? 4}
                  markerEnd={marker}
                  style={{
                    opacity: drawn ? 1 : 0,
                    transition: reduced
                      ? 'none'
                      : `opacity 150ms ease ${delay + drawMs - 80}ms`,
                  }}
                />
              )}
            </g>
          );
        })}
        {labels.map((label) => (
          <text
            key={`${label.x}-${label.y}-${label.text}`}
            x={label.x}
            y={label.y}
            textAnchor={label.anchor ?? 'middle'}
            dominantBaseline="middle"
            fill={`var(--color-${label.tone ?? 'paper'})`}
            fontSize={Math.max(16, label.size ?? 19)}
            fontWeight={700}
            stroke="var(--color-panel)"
            strokeWidth={8}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {label.text}
          </text>
        ))}
      </svg>
      {children}
    </div>
  );
}

/**
 * 箭頭旁的小膠囊標籤（HTML，字級 19）。x、y 是膠囊中心的畫布座標。
 * 預設白底描邊；給 tone 就是實心強調色配挖空字。
 */
export function ArrowLabel({
  x,
  y,
  tone,
  children,
}: {
  x: number;
  y: number;
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span
      className={`elevate-sm absolute inline-flex h-9 -translate-x-1/2 -translate-y-1/2 items-center rounded-full px-3.5 text-[19px] font-bold whitespace-nowrap border-line ${
        tone
          ? `${solidBg[tone]} text-on-accent ${solidFrame}`
          : `bg-panel text-paper ${thinFrame}`
      }`}
      style={{ left: x, top: y }}
    >
      {children}
    </span>
  );
}
