import { GLYPHS, type NodeKind } from './proposal-data';

/**
 * 六個系統元件的小圖示。線條定義在 proposal-data.ts 的 GLYPHS，
 * 這裡只負責畫：SVG 圖解裡用 GlyphPaths，一般 HTML 裡用 Glyph。
 */

/** 畫在 SVG 裡：左上角 (x, y)、邊長 size */
export function GlyphPaths({
  kind,
  x,
  y,
  size,
  color,
  strokeWidth = 2,
}: {
  kind: NodeKind;
  x: number;
  y: number;
  size: number;
  color: string;
  strokeWidth?: number;
}) {
  const glyph = GLYPHS[kind];
  return (
    <g
      transform={`translate(${x} ${y}) scale(${size / 24})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {glyph.paths.map((d) => (
        <path key={d} d={d} />
      ))}
      {glyph.circles?.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
      ))}
    </g>
  );
}

/** 放在 HTML 裡：顏色跟著文字色（className 給 text-teal 之類） */
export function Glyph({
  kind,
  size = 32,
  className = '',
}: {
  kind: NodeKind;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <GlyphPaths kind={kind} x={0} y={0} size={24} color="currentColor" />
    </svg>
  );
}
