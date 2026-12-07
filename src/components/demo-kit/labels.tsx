import type { ReactNode } from 'react';
import {
  solidBg,
  solidFrame,
  thinFrame,
  tintBg,
  toneBorder,
  type Tone,
} from './tones';

/**
 * 小標與標籤，以及兩個中文斷行小幫手。
 *
 * - SectionLabel：區塊上方的小標（「關鍵成果」「專案結構」），18px、faint
 * - Tag：一個詞的小膠囊（「新增」「必填」「示意」）
 * - KeepNames：識別字（LoginForm.tsx、use-auth、npm run dev）與指定的詞不要被拆開換行
 * - TailText：句尾的短句整段一起換行，不留兩三個字孤零零掛在最後一行
 *
 * 斷行小幫手只加 <span class="whitespace-nowrap">，複製出去的字不會變。
 *
 * 何時不要用：
 * - Tag 不是按鈕；要能點的用 pillClass / PillGroup
 * - SectionLabel 是 faint 色，不要放在 tint-* 或 highlight 底上（對比不夠）
 */

export function SectionLabel({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`font-display text-[18px] font-semibold tracking-wide text-faint ${className}`}
    >
      {children}
    </p>
  );
}

export type TagTone = Tone | 'panel' | 'highlight' | 'ink';

/**
 * 一個詞的小膠囊。
 * - solid（預設）：實心強調色配挖空字，最醒目
 * - soft：淡色底 + 同色實心描邊、字是 paper（描邊是不靠淡色的那個訊號）
 * tone 也可以是 panel（白底描邊）、highlight（第二強調填色）、ink（下沉的灰底）。
 */
export function Tag({
  children,
  tone = 'acid',
  variant = 'solid',
  size = 'md',
  className = '',
}: {
  children: ReactNode;
  tone?: TagTone;
  variant?: 'solid' | 'soft';
  /** md：高 30、字 17；sm：高 26、字 16 */
  size?: 'md' | 'sm';
  className?: string;
}) {
  let look: string;
  if (tone === 'panel') look = `bg-panel text-paper ${thinFrame} border-line`;
  else if (tone === 'highlight') look = `bg-highlight text-paper ${thinFrame} border-line`;
  else if (tone === 'ink') look = `bg-ink-soft text-paper ${thinFrame} border-line`;
  else if (variant === 'soft') look = `${tintBg[tone]} text-paper border-2 ${toneBorder[tone]}`;
  else look = `${solidBg[tone]} text-on-accent ${solidFrame} border-line`;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full leading-none font-bold whitespace-nowrap ${
        size === 'sm' ? 'h-[26px] px-2.5 text-[16px]' : 'h-[30px] px-3 text-[17px]'
      } ${look} ${className}`}
    >
      {children}
    </span>
  );
}

/* ── 斷行小幫手 ────────────────────────────────────────── */

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 帶 . - _ / @ 的英數識別字：LoginForm.tsx、use-auth、src/app、@types/react */
const IDENTIFIER = '[A-Za-z0-9@][A-Za-z0-9@._/-]*[._/-][A-Za-z0-9._/-]*[A-Za-z0-9]';

/**
 * 識別字與 keep 裡的詞不在中間換行。
 *   <KeepNames text="打開 src/components/LoginForm.tsx 再執行 npm run dev" keep={['npm run dev']} />
 */
export function KeepNames({
  text,
  keep = [],
}: {
  text: string;
  /** 另外要保持完整的詞（例如「Claude Code」「npm run dev」） */
  keep?: readonly string[];
}) {
  const phrases = [...keep]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);
  const pattern = new RegExp(`(${[...phrases, IDENTIFIER].join('|')})`, 'g');
  return (
    <>
      {text.split(pattern).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * 句尾的短句整段一起換行：從後面往前找標點（seps），後面那段在 limit 個字以內就包成不換行的 span。
 * 前面那段照 KeepNames 處理。英數算半個字（latinHalf，預設 true）。
 *   <TailText text="先讀完 README.md，再列出三個可以改進的地方。" />
 *
 * limit 什麼時候要調（預設 12）：
 *   - 截圖裡最後一行只剩一兩個字，而那一段（最後一個標點之後）是 13～16 個字：給 limit={16}。
 *     常見在窄卡片、側欄、表格格子裡的說明句。
 *   - 上限是「這個框一行放得下的字數減 2」：22px 字、400 寬的框一行約 17 個字，limit 最多 15。
 *     超過的話，不換行的那一段比框還寬，會整段凸出去（稽核會抓到溢出）。
 *   - 寬的框（一行 40 個字以上）用預設就好；調大只會讓第一行提早斷，留一大段空白。
 *   - 標點不是「，、：」時（例如「；」），用 seps 加進去，不要靠調大 limit。
 * 預設值不改：全站的句子是照 12 排過的，改預設要整站五套主題重新稽核。
 */
export function TailText({
  text,
  seps = '，、：',
  limit = 12,
  latinHalf = true,
  keep = [],
}: {
  text: string;
  /** 句尾短句前面的標點，預設「，、：」 */
  seps?: string;
  /** 句尾那段最多幾個字還要包成一整段（英數算半個），預設 12；什麼時候調見上面 */
  limit?: number;
  latinHalf?: boolean;
  keep?: readonly string[];
}) {
  const weight = (s: string) =>
    latinHalf
      ? [...s].reduce((sum, ch) => sum + (/[\x20-\x7e]/.test(ch) ? 0.5 : 1), 0)
      : s.length;
  let cut = -1;
  // 最後一個字是標點時不算（後面沒有短句）
  for (let at = text.length - 2; at >= 0; at--) {
    if (!seps.includes(text[at])) continue;
    if (weight(text.slice(at + 1)) > limit) break;
    cut = at;
  }
  if (cut < 0) return <KeepNames text={text} keep={keep} />;
  return (
    <>
      <KeepNames text={text.slice(0, cut + 1)} keep={keep} />
      <span className="whitespace-nowrap">{text.slice(cut + 1)}</span>
    </>
  );
}
