import { Fragment, type ReactNode } from 'react';
import { Badge } from './Badge';
import { CopyButton, type CopyLabels } from './CopyButton';
import {
  CORE_ORDER,
  coreLook,
  promptText,
  toLines,
  type Core,
  type CoreNames,
  type CorePrompt,
  type PromptPart,
} from './prompt';
import { solidBg, solidFrame, thinFrame, tintBg, toneBorder } from './tones';

/**
 * 提示詞卡片一族。
 *
 * - PromptCard：一則照原文的提示詞，保留換行，右上角一鍵複製。
 * - CorePromptCard：照「目標／上下文／成果」三段寫的提示詞，每段左邊一顆固定顏色的膠囊。
 * - PromptParts：一段話裡把三個核心各自標色（教「這句話哪裡是目標」），下面附圖例。
 * - KeyResults：提示詞下面的「關鍵成果」打勾清單（看哪裡、應該長怎樣）。
 * - SourceTag：行內的「出處」小膠囊。
 *
 * 何時用：任何「學員要照著貼」的提示詞頁。一頁只放提示詞 + 關鍵成果，結果的畫面放下一頁。
 * 何時不要用：AI 的回答 → Chat 的 AiBubble；指令 → AppWindow variant="terminal"。
 *
 * 複製出去的字永遠等於畫面上的字（標色、斷行輔助都只加 span，不改原文）。
 * 卡片右上角的複製鈕：copyWhat 改螢幕閱讀器念的「複製什麼」，copyLabels 改畫面上的「複製／已複製」。
 */

/* ── 共用外框 ─────────────────────────────────────────── */

/** 卡片右上角複製鈕的字：PromptCard、CorePromptCard 原樣轉給 CopyButton */
interface CopyWords {
  /** 螢幕閱讀器念「複製{copyWhat}」，預設「提示詞」 */
  copyWhat?: string;
  /** 複製鈕畫面上的字，預設 { copy: '複製', copied: '已複製' } */
  copyLabels?: Partial<CopyLabels>;
}

function CardHead({
  label,
  where,
  copyText,
  copyWhat,
  copyLabels,
}: CopyWords & {
  label: ReactNode;
  where?: ReactNode;
  copyText: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <span
        className={`inline-flex h-9 items-center rounded-full bg-highlight px-4 text-[19px] font-bold whitespace-nowrap text-paper ${thinFrame} border-line`}
      >
        {label}
      </span>
      {where && <span className="text-[18px] text-muted">{where}</span>}
      <CopyButton text={copyText} what={copyWhat} labels={copyLabels} className="ml-auto" />
    </div>
  );
}

const cardClass =
  'elevate-sm flex min-h-0 flex-col gap-4 rounded-2xl border-frame border-line bg-panel p-6';

/**
 * 做記號的一行（marks 指到的那幾行）：highlight 底色 + 4px 實心 acid 底線，淡入淡出 300ms。
 *
 * 只靠 highlight 底色不夠：它的色相每套主題不同（不一定是黃的），dev 的深綠底壓在深色面板上
 * 幾乎看不出來。底線是不靠淡色的那個實心訊號，用 inset 陰影畫，開關時版面不會跳。
 * 說明文字請寫「畫底色的行」或「做記號的行」，不要寫「標黃的行」。
 */
function markClass(on: boolean) {
  return `rounded-md px-1 box-decoration-clone transition-[background-color,box-shadow] duration-300 ${
    on ? 'bg-highlight shadow-[inset_0_-4px_0_var(--color-acid)]' : ''
  }`;
}

/* ── PromptCard ───────────────────────────────────────── */

export function PromptCard({
  text,
  label = '提示詞',
  where,
  marks,
  copyWhat,
  copyLabels,
  textClass = 'text-[21px] leading-[1.65]',
  className = '',
}: CopyWords & {
  /** 原文（保留換行，一字不改） */
  text: string;
  /** 左上角的膠囊 */
  label?: ReactNode;
  /** 貼在哪裡（例如「貼到 Claude Code」） */
  where?: ReactNode;
  /** 要做記號的行（以 \n 切開後的第幾行，0 起算）：highlight 底色 + acid 底線 */
  marks?: readonly number[];
  textClass?: string;
  className?: string;
}) {
  return (
    <div className={`${cardClass} ${className}`}>
      <CardHead
        label={label}
        where={where}
        copyText={text}
        copyWhat={copyWhat}
        copyLabels={copyLabels}
      />
      {marks ? (
        <div className={`text-paper ${textClass}`}>
          {text.split('\n').map((line, i) => (
            <span key={i} className="block min-h-[1lh] whitespace-pre-wrap">
              <span className={markClass(marks.includes(i))}>{line}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className={`whitespace-pre-wrap text-paper ${textClass}`}>{text}</p>
      )}
    </div>
  );
}

/* ── CorePromptCard ───────────────────────────────────── */

/** 要做記號的行：哪一段的第幾行（0 起算） */
export type CorePromptMarks = Partial<Record<Core, readonly number[]>>;

export function CorePromptCard({
  prompt,
  label = '提示詞',
  where,
  names = {},
  marks,
  copyWhat,
  copyLabels,
  textClass = 'text-[21px] leading-normal',
  className = '',
}: CopyWords & {
  prompt: CorePrompt;
  label?: ReactNode;
  where?: ReactNode;
  /** 換掉核心的名稱，例如 { result: '驗收' } */
  names?: CoreNames;
  marks?: CorePromptMarks;
  textClass?: string;
  className?: string;
}) {
  return (
    <div className={`${cardClass} ${className}`}>
      <CardHead
        label={label}
        where={where}
        copyText={promptText(prompt, names)}
        copyWhat={copyWhat}
        copyLabels={copyLabels}
      />
      <div className="flex flex-col gap-3.5">
        {CORE_ORDER.map((core) => {
          const lines = toLines(prompt[core]);
          const tone = coreLook[core].tone;
          return (
            <div key={core} className="flex items-start gap-4">
              <span
                className={`mt-0.5 inline-flex h-8 w-[84px] shrink-0 items-center justify-center rounded-full text-[18px] font-bold text-on-accent ${solidBg[tone]} ${solidFrame} border-line`}
              >
                {names[core] ?? coreLook[core].name}
              </span>
              {lines.length === 1 ? (
                <p className={`min-w-0 flex-1 text-paper ${textClass}`}>
                  <span className={markClass(!!marks?.[core]?.includes(0))}>
                    {lines[0]}
                  </span>
                </p>
              ) : (
                <ul className={`min-w-0 flex-1 text-paper ${textClass}`}>
                  {lines.map((line, i) => (
                    <li key={i} className="flex gap-1">
                      <span className="text-muted" aria-hidden>
                        ・
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={markClass(!!marks?.[core]?.includes(i))}>
                          {line}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── PromptParts ──────────────────────────────────────── */

export function PromptParts({
  parts,
  legend = true,
  legendLabel = '三個核心',
  names = {},
  textClass = 'text-[22px] leading-[1.9]',
  className = '',
}: {
  parts: readonly PromptPart[];
  /** 下面的「三個核心」圖例（只列出有用到的） */
  legend?: boolean;
  /** 圖例前面的小字，預設「三個核心」 */
  legendLabel?: string;
  names?: CoreNames;
  textClass?: string;
  className?: string;
}) {
  const used = CORE_ORDER.filter((core) =>
    parts.some((part) => typeof part !== 'string' && part[0] === core),
  );
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <p className={`whitespace-pre-wrap text-paper ${textClass}`}>
        {parts.map((part, i) => {
          if (typeof part === 'string') return <Fragment key={i}>{part}</Fragment>;
          const tone = coreLook[part[0]].tone;
          // 淡色底 + 3px 實心底線：底線是不靠淡色的那個訊號
          return (
            <span
              key={i}
              className={`rounded-t-md border-b-[3px] px-1 py-0.5 box-decoration-clone ${tintBg[tone]} ${toneBorder[tone]}`}
            >
              {part[1]}
            </span>
          );
        })}
      </p>
      {legend && used.length > 0 && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-line-soft pt-3">
          <span className="text-[17px] text-muted">{legendLabel}</span>
          {used.map((core) => (
            <span
              key={core}
              className={`inline-flex h-7 items-center rounded-full px-3 text-[17px] font-bold text-on-accent ${solidBg[coreLook[core].tone]} ${solidFrame} border-line`}
            >
              {names[core] ?? coreLook[core].name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── KeyResults ───────────────────────────────────────── */

export interface KeyResult {
  /** 看哪裡（粗體） */
  where: ReactNode;
  /** 應該長怎樣 */
  should: ReactNode;
}

/** KeyResults 的兩種大小：md 當配角（提示詞下方）、lg 當這一頁的主角 */
const keyResultSizes = {
  md: { badge: 32, badgeFont: 17, text: 'text-[20px]', label: 'text-[18px]' },
  lg: { badge: 40, badgeFont: 20, text: 'text-[24px]', label: 'text-[20px]' },
} as const;

export function KeyResults({
  items,
  label = '關鍵成果',
  size = 'md',
  className = '',
}: {
  items: readonly KeyResult[];
  /** 上面的小標；給 null 不放 */
  label?: string | null;
  /** md（預設，20px）放在提示詞下方當配角；lg（24px）當頁面主角 */
  size?: 'md' | 'lg';
  className?: string;
}) {
  const look = keyResultSizes[size];
  return (
    <div className={`flex shrink-0 flex-col gap-2 ${className}`}>
      {label !== null && (
        <p className={`font-display ${look.label} font-semibold tracking-wide text-faint`}>
          {label}
        </p>
      )}
      <ul className="flex flex-col gap-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3">
            <Badge size={look.badge} tone="teal" fontSize={look.badgeFont} className="mt-0.5">
              <span aria-hidden>✓</span>
            </Badge>
            <p className={`min-w-0 flex-1 ${look.text} leading-snug text-muted`}>
              <span className="font-bold text-paper">{item.where}</span>
              {'：'}
              {item.should}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── SourceTag ────────────────────────────────────────── */

export function SourceTag({
  children,
  label = '出處',
  className = '',
}: {
  children: ReactNode;
  /** 前面的小字；給 null 不放 */
  label?: string | null;
  className?: string;
}) {
  return (
    <span
      className={`ml-1.5 inline-flex h-7 items-center gap-1.5 rounded-full bg-ink-soft px-2.5 align-middle text-[16px] leading-none font-bold whitespace-nowrap text-paper ${thinFrame} border-line ${className}`}
    >
      {label !== null && <span className="font-semibold text-muted">{label}</span>}
      {children}
    </span>
  );
}
