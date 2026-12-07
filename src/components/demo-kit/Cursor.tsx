import type { ReactNode } from 'react';
import { solidFrame } from './tones';

/**
 * Cursor：一個假的滑鼠游標（inline SVG），出現時彈一下。
 * TargetRing：把「要點的那個按鈕」框起來，右下角放游標、上面一顆「點這裡」。
 *
 * 何時用：操作示範畫面（StepScreenPlayer 這類）要指出「下一步按哪裡」。
 * 何時不要用：
 * - 真的可以按的按鈕就不需要假游標，學員自己會點
 * - 不要用截圖或點陣圖的游標
 *
 * 游標一律放在被點的元素「裡面」（右下角），不要伸到外面：
 * 伸出去的東西會撐大捲動容器，溢出稽核會抓到。所以被包的元素至少要 30px 高。
 * 「點這裡」膠囊在元素正上方（往上伸出約 38px）：往上不會撐大捲動容器，
 * 但如果被點的元素貼著 overflow-hidden 容器（例如 AppWindow）的頂端會被裁掉，上面要留 40px。
 */

export function Cursor({
  size = 36,
  pressed = false,
  bounce = true,
  className = '',
}: {
  /** 寬高（舞台像素），預設 36 */
  size?: number;
  /** 按下去：縮成 0.88 */
  pressed?: boolean;
  /** 掛上去時彈一下（animate-bounce-in） */
  bounce?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`pointer-events-none inline-block ${bounce ? 'animate-bounce-in' : ''} ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className="block origin-top-left transition-transform duration-150"
        style={{ transform: pressed ? 'scale(0.88)' : undefined }}
      >
        <path
          d="M4 2 L4 20 L9 15.5 L12.5 22.5 L15.8 21 L12.4 14 L19 14 Z"
          fill="var(--color-paper)"
          stroke="var(--color-panel)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function TargetRing({
  children,
  label = '點這裡',
  pressed = false,
  show = true,
  cursorSize = 30,
  className = '',
}: {
  children: ReactNode;
  /** 上方的小膠囊；給 null 就不放 */
  label?: ReactNode;
  pressed?: boolean;
  /** false 時只留原本的元素（框、游標、標籤都拿掉，版面不跳） */
  show?: boolean;
  cursorSize?: number;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-flex rounded-xl ${
        show ? 'ring-[3px] ring-acid ring-offset-2 ring-offset-panel' : ''
      } ${className}`}
    >
      {children}
      {show && (
        <>
          <Cursor
            size={cursorSize}
            pressed={pressed}
            className="absolute right-1 bottom-0 z-20"
          />
          {label !== null && (
            <span
              className={`animate-bounce-in pointer-events-none absolute bottom-full left-1/2 z-20 mb-2.5 inline-flex h-7 -translate-x-1/2 items-center rounded-full bg-acid px-2.5 text-[16px] leading-none font-bold whitespace-nowrap text-on-accent ${solidFrame} border-line`}
              aria-hidden
            >
              {label}
            </span>
          )}
        </>
      )}
    </span>
  );
}
