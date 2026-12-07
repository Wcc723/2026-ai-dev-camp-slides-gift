import type { ReactNode } from 'react';
import { Badge } from './Badge';
import { statusLook, type StatusKind } from './status';
import { thinFrame } from './tones';

/**
 * StatusMark：一個狀態圓章（✓ 符合、✕ 不符合、？ 待確認、△ 部分）。
 * Verdict：圓章 + 一句結論的膠囊，放在比較、檢查的最後。
 *
 * 何時用：檢查清單的每一項、比較表的格子、「AI 的回答對不對」的判定。
 * 何時不要用：
 * - 只是編號 → Badge
 * - 一般的分類標籤（「前端」「新功能」）→ Tag
 *
 * 狀態永遠同時有「符號 + 字 + 實心色」，投影機把顏色吃掉也看得懂。
 * 要重播蓋章動畫：換 key（`<Verdict key={round} …>`）讓它重新掛載。
 *
 * 念給螢幕閱讀器的字預設是 statusLook 的「符合／不符合／待確認／部分」。換說法給 label
 * （例如 label="通過"）：螢幕閱讀器念它，word={true} 時畫面上印的也是它。
 * word 給字串則只換畫面上印的字，螢幕閱讀器還是念 label（沒給 label 就念 word 的字串）。
 */

/**
 * 圓章裡的符號畫成 SVG：每一套主題的標題字體不同（開發者是等寬字），
 * 文字的 ✓ ✕ 粗細會差很多；SVG 的筆畫在五套主題下都一樣粗。
 */
function StatusGlyph({ kind, size }: { kind: StatusKind; size: number }) {
  const px = Math.round(size * 0.52);
  return (
    <svg
      viewBox="0 0 24 24"
      width={px}
      height={px}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {kind === 'ok' && <path d="M5 12.5 9.5 17 19 7.5" />}
      {kind === 'no' && <path d="M6.5 6.5 17.5 17.5 M17.5 6.5 6.5 17.5" />}
      {kind === 'partly' && <path d="M12 4.8 20 18.6 H4 Z" />}
      {kind === 'ask' && (
        <>
          <path d="M8.6 8.8a3.5 3.5 0 1 1 5.1 3.1c-1 .55-1.7 1.25-1.7 2.4v.6" />
          <circle cx={12} cy={19.2} r={1.7} fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

export interface StatusMarkProps {
  kind: StatusKind;
  /** 直徑（舞台像素），預設 36 */
  size?: number;
  /** 在圓章右邊印出字（符合／不符合…）。給字串就印那個字 */
  word?: boolean | string;
  /** 念給螢幕閱讀器的字，預設照 kind（符合／不符合／待確認／部分）；word={true} 時畫面上也印它 */
  label?: string;
  /** 掛上去時像蓋章一樣壓下來（animate-stamp-pop） */
  pop?: boolean;
  /** pop 的延遲（毫秒），一排圓章依序蓋下去時用 */
  delay?: number;
  /** 「不符合」改用 danger（破壞性操作、刪除、不可逆的錯） */
  danger?: boolean;
  /** 圓章旁的字級，預設 20 */
  wordSize?: number;
  className?: string;
}

export function StatusMark({
  kind,
  size = 36,
  word = false,
  label,
  pop = false,
  delay = 0,
  danger = false,
  wordSize = 20,
  className = '',
}: StatusMarkProps) {
  const look = statusLook[kind];
  const spoken = label ?? (typeof word === 'string' ? word : look.word);
  const text = typeof word === 'string' ? word : spoken;
  const tone = kind === 'no' && danger ? 'danger' : look.tone;
  const mark = (
    <Badge
      size={size}
      tone={tone}
      label={spoken}
      className={`${pop ? 'animate-stamp-pop' : ''} ${word ? '' : className}`}
      style={pop && delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      <StatusGlyph kind={kind} size={size} />
    </Badge>
  );

  if (!word) return mark;

  return (
    <span className={`inline-flex shrink-0 items-center gap-2 ${className}`}>
      {mark}
      <span
        className="font-bold whitespace-nowrap text-paper"
        style={{ fontSize: wordSize }}
        aria-hidden
      >
        {text}
      </span>
    </span>
  );
}

export interface VerdictProps {
  kind: StatusKind;
  /** 一句結論（建議 20 字以內，膠囊不換行） */
  children: ReactNode;
  /** md：字 22、圓章 40；lg：字 26、圓章 48 */
  size?: 'md' | 'lg';
  /** 圓章念給螢幕閱讀器的字，預設照 kind（符合／不符合／待確認／部分） */
  label?: string;
  danger?: boolean;
  /** 圓章蓋下去的延遲（毫秒） */
  delay?: number;
  className?: string;
}

export function Verdict({
  kind,
  children,
  size = 'md',
  label,
  danger = false,
  delay = 0,
  className = '',
}: VerdictProps) {
  const lg = size === 'lg';
  return (
    <p
      role="status"
      className={`elevate-sm inline-flex shrink-0 items-center gap-3 rounded-full bg-panel py-1.5 pr-6 pl-1.5 font-bold whitespace-nowrap text-paper ${thinFrame} border-line ${
        lg ? 'text-[26px]' : 'text-[22px]'
      } ${className}`}
    >
      <StatusMark
        kind={kind}
        size={lg ? 48 : 40}
        label={label}
        danger={danger}
        delay={delay}
        pop
      />
      {children}
    </p>
  );
}
