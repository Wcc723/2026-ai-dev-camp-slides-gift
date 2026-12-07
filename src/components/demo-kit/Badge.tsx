import type { CSSProperties, ReactNode } from 'react';
import { solidBg, solidFrame, thinFrame, type Tone } from './tones';

/**
 * Badge：圓形小貼紙，裡面放一個號碼、✓、✕ 或 ？。
 *
 * 何時用：步驟編號、清單前面的號碼、表格裡的小狀態圓點、圖解節點上的序號。
 * 何時不要用：
 * - 要表達「符合／不符合／待確認／部分」→ 用 StatusMark（它幫你配好符號、顏色和念出來的字）
 * - 要放一個詞（「新增」「必填」）→ 用 Tag，圓形塞不下字
 *
 * 填色與文字色放在同一個元素上，稽核腳本量到的就是「字壓在圓上」的真實對比。
 */

export type BadgeTone = Tone | 'panel' | 'highlight';

function toneClass(tone: BadgeTone) {
  // 白底的圓要有邊才看得出來
  if (tone === 'panel') return `bg-panel text-paper ${thinFrame} border-line`;
  // highlight 只當填色，上面一律 paper
  if (tone === 'highlight') {
    return `bg-highlight text-paper ${thinFrame} border-line`;
  }
  return `${solidBg[tone]} text-on-accent ${solidFrame} border-line`;
}

export interface BadgeProps {
  /** 直徑（舞台像素），預設 40 */
  size?: number;
  /** 顏色。強調色是實心圓配挖空字；panel 是白底描邊；highlight 是第二強調的填色 */
  tone?: BadgeTone;
  /** 加一層小陰影（主題決定長相：輕鬆是硬邊、紙本沒有） */
  lift?: boolean;
  /** 字級，預設是直徑的一半（最小 16） */
  fontSize?: number;
  /** 給螢幕閱讀器念的字。沒給時裡面的字照常被念出來 */
  label?: string;
  className?: string;
  /** 額外的 inline style（例如 animationDelay） */
  style?: CSSProperties;
  children?: ReactNode;
}

export function Badge({
  size = 40,
  tone = 'acid',
  lift = false,
  fontSize,
  label,
  className = '',
  style,
  children,
}: BadgeProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      className={`inline-grid shrink-0 place-items-center rounded-full font-display leading-none font-bold ${toneClass(tone)} ${
        lift ? 'elevate-sm' : ''
      } ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: fontSize ?? Math.max(16, Math.round(size * 0.5)),
        ...style,
      }}
    >
      {label ? <span aria-hidden>{children}</span> : children}
    </span>
  );
}
